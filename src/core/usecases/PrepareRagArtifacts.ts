import type { ProjectRepository } from '../ports/RepositoryPort.js';
import type { ChunkerPort } from '../ports/ChunkerPort.js';
import type { VectorIndexPort } from '../ports/VectorIndexPort.js';
import type { Logger } from '../../infra/logging/logger.js';

export class PrepareRagArtifacts {
  constructor(
    private projectRepo: ProjectRepository,
    private chunker: ChunkerPort,
    _vectorIndex: VectorIndexPort,
    private logger: Logger
  ) {}

  async execute(projectId: string): Promise<void> {
    this.logger.info('Preparing RAG artifacts', { projectId });

    const project = await this.projectRepo.findById(projectId);
    if (!project) {
      throw new Error(`Project not found: ${projectId}`);
    }

    const chunks = await this.chunker.chunk(project.markdown, projectId);

    // TODO: Add embedding generation before indexing
    // await this.embedder.generateEmbeddings(chunks);
    // await this.vectorIndex.indexChunks(chunks);

    this.logger.info('RAG artifacts prepared (vector indexing skipped)', {
      projectId,
      chunkCount: chunks.length,
    });
  }

  async executeForAll(): Promise<void> {
    this.logger.info('Preparing RAG artifacts for all projects');

    const projects = await this.projectRepo.list({});

    for (const project of projects) {
      try {
        await this.execute(project.id);
      } catch (error) {
        this.logger.error('Failed to prepare RAG artifacts', error as Error, {
          projectId: project.id,
        });
      }
    }

    this.logger.info('RAG artifacts preparation completed', {
      totalProjects: projects.length,
    });
  }
}
