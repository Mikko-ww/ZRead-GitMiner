import type { JobStatus } from '../../../core/entities/ScrapingJob.js';

export interface JobData {
  githubUrl: string;
  jobId: string;
}

export interface JobResult {
  projectId: string;
  githubUrl: string;
  scrapedAt: Date;
}

export interface JobProgress {
  status: JobStatus;
  attempts: number;
  error?: string;
}
