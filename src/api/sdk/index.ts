import { createContainer, closeContainer } from '../../composition/container.js';
import type { Container } from '../../composition/container.js';
import type { ProjectOverview } from '../../core/entities/ProjectOverview.js';
import type { JobStatus } from '../../core/entities/ScrapingJob.js';
import type { ListOptions } from '../../core/ports/RepositoryPort.js';
import type { VectorSearchResult } from '../../core/ports/VectorIndexPort.js';
import type { ExportResult } from '../../core/usecases/ExportProjectMarkdown.js';

export class ZReadGitMinerSDK {
  private container: Container;

  constructor() {
    this.container = createContainer();
  }

  async ingestProject(githubUrl: string): Promise<string> {
    return await this.container.ingestUseCase.execute(githubUrl);
  }

  async ingestBatch(githubUrls: string[]): Promise<string[]> {
    return await this.container.queue.addBatch(githubUrls);
  }

  async getJobStatus(jobId: string): Promise<JobStatus> {
    return await this.container.queue.getJobStatus(jobId);
  }

  async cancelJob(jobId: string): Promise<void> {
    return await this.container.queue.cancelJob(jobId);
  }

  async getProject(projectId: string): Promise<ProjectOverview | null> {
    return await this.container.projectRepository.findById(projectId);
  }

  async getProjectByUrl(githubUrl: string): Promise<ProjectOverview | null> {
    return await this.container.projectRepository.findByGithubUrl(githubUrl);
  }

  async listProjects(options: ListOptions = {}): Promise<ProjectOverview[]> {
    return await this.container.projectRepository.list(options);
  }

  async deleteProject(projectId: string): Promise<void> {
    return await this.container.projectRepository.delete(projectId);
  }

  async searchSimilar(
    embedding: Float32Array,
    limit: number = 10
  ): Promise<VectorSearchResult[]> {
    return await this.container.vectorIndex.search(embedding, limit);
  }

  async prepareRagArtifacts(projectId: string): Promise<void> {
    return await this.container.prepareRagUseCase.execute(projectId);
  }

  async prepareAllRagArtifacts(): Promise<void> {
    return await this.container.prepareRagUseCase.executeForAll();
  }

  async exportProject(
    projectIdOrUrl: string,
    outputPath?: string
  ): Promise<string> {
    return await this.container.exportUseCase.exportSingle(projectIdOrUrl, outputPath);
  }

  async exportProjects(
    projectIds: string[],
    outputDir: string
  ): Promise<ExportResult[]> {
    return await this.container.exportUseCase.exportBatch(projectIds, outputDir);
  }

  async exportAllProjects(outputDir: string): Promise<ExportResult[]> {
    return await this.container.exportUseCase.exportAll(outputDir);
  }

  async startWorker(): Promise<void> {
    await this.container.worker.start();
  }

  async stopWorker(): Promise<void> {
    await this.container.worker.stop();
  }

  async close(): Promise<void> {
    await closeContainer(this.container);
  }
}

export function createSDK(): ZReadGitMinerSDK {
  return new ZReadGitMinerSDK();
}
