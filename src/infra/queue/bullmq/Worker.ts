/**
 * Worker.ts
 * 
 * BullMQ Worker 实现 - 处理队列中的爬取任务
 * 
 * 主要职责：
 * - 从队列中获取任务
 * - 执行爬取和持久化操作
 * - 处理任务失败和重试
 * - 记录任务执行日志
 * 
 * 设计说明：
 * - 支持并发处理多个任务
 * - 使用速率限制防止过载
 * - 监听任务事件（完成、失败、错误）
 * - 依赖注入爬取逻辑，保持解耦
 */

import { Worker as BullMQWorker, Job } from 'bullmq';
import type { Config } from '../../../config/index.js';
import type { Logger } from '../../logging/logger.js';
import type { JobData, JobResult } from './types.js';

/**
 * Worker 依赖接口
 */
export interface WorkerDependencies {
  /** 爬取并持久化项目的函数 */
  scrapeAndPersist: (githubUrl: string) => Promise<string>;
}

/**
 * BullMQ Worker 实现
 */
export class Worker {
  private worker: BullMQWorker<JobData, JobResult>;

  constructor(
    config: Config,
    private logger: Logger,
    private dependencies: WorkerDependencies
  ) {
    const connection: Record<string, any> = {
      host: config.redis.host,
      port: config.redis.port,
    };

    if (config.redis.password) {
      connection.password = config.redis.password;
    }

    this.worker = new BullMQWorker<JobData, JobResult>(
      'scraping-jobs',
      async (job: Job<JobData>) => this.processJob(job),
      {
        connection,
        concurrency: config.queue.concurrency,
        limiter: {
          max: config.queue.maxJobsPerWorker,
          duration: 60000,
        },
      }
    );

    this.setupEventHandlers();

    this.logger.info('Worker initialized', {
      concurrency: config.queue.concurrency,
      maxJobsPerWorker: config.queue.maxJobsPerWorker,
    });
  }

  private async processJob(job: Job<JobData>): Promise<JobResult> {
    const { githubUrl, jobId } = job.data;

    this.logger.info('Processing job', {
      jobId,
      githubUrl,
      attempt: job.attemptsMade + 1,
    });

    try {
      const projectId = await this.dependencies.scrapeAndPersist(githubUrl);

      this.logger.info('Job completed successfully', {
        jobId,
        githubUrl,
        projectId,
      });

      return {
        projectId,
        githubUrl,
        scrapedAt: new Date(),
      };
    } catch (error) {
      this.logger.error('Job failed', error as Error, {
        jobId,
        githubUrl,
        attempt: job.attemptsMade + 1,
      });

      throw error;
    }
  }

  private setupEventHandlers(): void {
    this.worker.on('completed', (job) => {
      const logContext: Record<string, any> = {};
      if (job.id) logContext.jobId = job.id;
      if (job.returnvalue) logContext.returnValue = job.returnvalue;
      
      this.logger.info('Job completed event', logContext);
    });

    this.worker.on('failed', (job, err) => {
      const logContext: Record<string, any> = {};
      if (job?.id) logContext.jobId = job.id;
      if (job?.attemptsMade !== undefined) logContext.attemptsMade = job.attemptsMade;
      
      this.logger.error('Job failed event', err, logContext);
    });

    this.worker.on('error', (err) => {
      this.logger.error('Worker error', err);
    });
  }

  async start(): Promise<void> {
    this.logger.info('Worker started');
  }

  async stop(): Promise<void> {
    await this.worker.close();
    this.logger.info('Worker stopped');
  }
}
