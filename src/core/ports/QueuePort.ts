import type { JobStatus } from '../entities/ScrapingJob.js';

export interface QueuePort {
  addJob(githubUrl: string): Promise<string>;
  addBatch(githubUrls: string[]): Promise<string[]>;
  getJobStatus(jobId: string): Promise<JobStatus>;
  cancelJob(jobId: string): Promise<void>;
}
