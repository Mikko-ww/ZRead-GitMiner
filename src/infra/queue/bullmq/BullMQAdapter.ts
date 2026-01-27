/**
 * BullMQAdapter.ts
 * 
 * BullMQ 任务队列适配器 - 实现 QueuePort 接口
 * 
 * 主要职责：
 * - 添加爬取任务到队列
 * - 支持单个和批量任务
 * - 查询任务状态
 * - 取消任务
 * 
 * 技术细节：
 * - 使用 BullMQ + Redis 实现任务队列
 * - 支持指数退避重试策略
 * - 自动清理完成和失败的任务
 * - 生成确定性的任务 ID
 */

import { Queue, QueueEvents } from 'bullmq';
import { createHash } from 'crypto';
import type { QueuePort, QueueStats, FailedJobInfo } from '../../../core/ports/QueuePort.js';
import { JobStatus } from '../../../core/entities/ScrapingJob.js';
import type { Config } from '../../../config/index.js';
import type { Logger } from '../../logging/logger.js';
import type { JobData } from './types.js';

/**
 * BullMQ 适配器实现
 */
export class BullMQAdapter implements QueuePort {
  private queue: Queue<JobData>;
  private queueEvents: QueueEvents;

  constructor(
    config: Config,
    private logger: Logger
  ) {
    const connection: Record<string, any> = {
      host: config.redis.host,
      port: config.redis.port,
    };

    if (config.redis.password) {
      connection.password = config.redis.password;
    }

    this.queue = new Queue('scraping-jobs', {
      connection,
      defaultJobOptions: {
        attempts: config.scraper.maxRetries,
        backoff: {
          type: 'exponential',
          delay: 5000,
        },
        removeOnComplete: {
          count: 1000,
          age: 7 * 24 * 3600,
        },
        removeOnFail: {
          count: 1000,
          age: 7 * 24 * 3600,
        },
      },
    }) as Queue<JobData>;

    this.queueEvents = new QueueEvents('scraping-jobs', { connection });

    this.logger.info('BullMQ queue initialized', {
      queueName: 'scraping-jobs',
      redis: `${config.redis.host}:${config.redis.port}`,
    });
  }

  async addJob(githubUrl: string): Promise<string> {
    const projectId = this.generateProjectId(githubUrl);
    const jobId = this.generateUniqueJobId(githubUrl);

    await this.queue.add(
      'scrape-project',
      { githubUrl, jobId },
      { jobId }
    );

    this.logger.info('Job added to queue', { jobId, projectId, githubUrl });

    return jobId;
  }

  async addBatch(githubUrls: string[]): Promise<string[]> {
    const jobs = githubUrls.map((githubUrl) => {
      const jobId = this.generateUniqueJobId(githubUrl);
      return {
        name: 'scrape-project',
        data: { githubUrl, jobId },
        opts: { jobId },
      };
    });

    await this.queue.addBulk(jobs);

    const jobIds = jobs.map((job) => job.data.jobId);

    this.logger.info('Batch jobs added to queue', {
      count: jobIds.length,
      jobIds,
    });

    return jobIds;
  }

  async getJobStatus(jobId: string): Promise<JobStatus> {
    const job = await this.queue.getJob(jobId);

    if (!job) {
      throw new Error(`Job not found: ${jobId}`);
    }

    const state = await job.getState();

    switch (state) {
      case 'waiting':
      case 'delayed':
        return JobStatus.PENDING;
      case 'active':
        return JobStatus.PROCESSING;
      case 'completed':
        return JobStatus.COMPLETED;
      case 'failed':
        return job.attemptsMade < job.opts.attempts!
          ? JobStatus.RETRYING
          : JobStatus.FAILED;
      default:
        return JobStatus.PENDING;
    }
  }

  async cancelJob(jobId: string): Promise<void> {
    const job = await this.queue.getJob(jobId);

    if (!job) {
      throw new Error(`Job not found: ${jobId}`);
    }

    await job.remove();

    this.logger.info('Job cancelled', { jobId });
  }

  async getQueueStats(): Promise<QueueStats> {
    const counts = await this.queue.getJobCounts();
    
    const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
    
    const completed = counts.completed || 0;
    const failed = counts.failed || 0;
    const processed = completed + failed;
    
    const successRate = processed > 0 ? (completed / processed) * 100 : 0;
    const failureRate = processed > 0 ? (failed / processed) * 100 : 0;
    
    const stats: QueueStats = {
      waiting: counts.waiting || 0,
      paused: counts.paused || 0,
      active: counts.active || 0,
      completed,
      failed,
      delayed: counts.delayed || 0,
      prioritized: counts.prioritized || 0,
      'waiting-children': counts['waiting-children'] || 0,
      total,
      successRate: Math.round(successRate * 100) / 100,
      failureRate: Math.round(failureRate * 100) / 100,
    };
    
    this.logger.info('Queue stats retrieved', stats);
    
    return stats;
  }

  async getFailedJobs(): Promise<FailedJobInfo[]> {
    const failedJobs = await this.queue.getFailed(0, -1);
    
    const failedJobInfos: FailedJobInfo[] = failedJobs.map((job) => {
      const info: FailedJobInfo = {
        jobId: job.id || 'unknown',
        githubUrl: job.data.githubUrl,
        failedReason: job.failedReason,
        attemptsMade: job.attemptsMade,
      };
      
      if (job.finishedOn) {
        info.failedAt = new Date(job.finishedOn);
      }
      
      return info;
    });
    
    this.logger.info('Failed jobs retrieved', { count: failedJobInfos.length });
    
    return failedJobInfos;
  }

  async retryFailedJobs(): Promise<number> {
    const failedJobs = await this.queue.getFailed(0, -1);
    
    let retriedCount = 0;
    
    for (const job of failedJobs) {
      try {
        await job.retry();
        retriedCount++;
      } catch (error) {
        this.logger.error('Failed to retry job', error as Error, { jobId: job.id || 'unknown' });
      }
    }
    
    this.logger.info('Failed jobs retried', { retriedCount, totalFailed: failedJobs.length });
    
    return retriedCount;
  }

  async clearAllJobs(): Promise<number> {
    const counts = await this.queue.getJobCounts();
    const totalBefore = Object.values(counts).reduce((sum, count) => sum + count, 0);
    
    await this.queue.drain();
    await this.queue.clean(0, 0, 'completed');
    await this.queue.clean(0, 0, 'failed');
    
    this.logger.info('All jobs cleared', { clearedCount: totalBefore });
    
    return totalBefore;
  }

  async close(): Promise<void> {
    await this.queueEvents.close();
    await this.queue.close();
    this.logger.info('BullMQ queue closed');
  }

  private generateProjectId(githubUrl: string): string {
    return createHash('sha256').update(githubUrl).digest('hex');
  }

  private generateUniqueJobId(githubUrl: string): string {
    const projectId = this.generateProjectId(githubUrl);
    const timestamp = Date.now();
    return `${projectId}-${timestamp}`;
  }
}
