import { Worker as BullMQWorker, Job } from 'bullmq';
import type { Config } from '../../../config/index.js';
import type { Logger } from '../../logging/logger.js';
import type { JobData, JobResult } from './types.js';

export interface WorkerDependencies {
  scrapeAndPersist: (githubUrl: string) => Promise<string>;
}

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
