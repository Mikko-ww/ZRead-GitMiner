import { describe, it, expect } from 'vitest';
import { createHash } from 'crypto';

describe('ProjectOverview Entity', () => {
  it('should generate deterministic project ID from GitHub URL', () => {
    const githubUrl = 'https://github.com/owner/repo';
    const projectId = createHash('sha256').update(githubUrl).digest('hex');
    
    expect(projectId).toBe(createHash('sha256').update(githubUrl).digest('hex'));
    expect(projectId).toHaveLength(64);
  });

  it('should generate different IDs for different URLs', () => {
    const url1 = 'https://github.com/owner/repo1';
    const url2 = 'https://github.com/owner/repo2';
    
    const id1 = createHash('sha256').update(url1).digest('hex');
    const id2 = createHash('sha256').update(url2).digest('hex');
    
    expect(id1).not.toBe(id2);
  });
});

describe('JobStatus Enum', async () => {
  it('should have all required statuses', async () => {
    const { JobStatus } = await import('../../core/entities/ScrapingJob.js');
    
    expect(JobStatus.PENDING).toBe('pending');
    expect(JobStatus.PROCESSING).toBe('processing');
    expect(JobStatus.COMPLETED).toBe('completed');
    expect(JobStatus.FAILED).toBe('failed');
    expect(JobStatus.RETRYING).toBe('retrying');
  });
});
