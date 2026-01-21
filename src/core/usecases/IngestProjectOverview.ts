import type { ScraperPort } from '../ports/ScraperPort.js';
import type { MarkdownPort } from '../ports/MarkdownPort.js';
import type { ProjectRepository } from '../ports/RepositoryPort.js';
import type { ChunkerPort } from '../ports/ChunkerPort.js';
import type { VectorIndexPort } from '../ports/VectorIndexPort.js';
import type { ProjectOverview } from '../entities/ProjectOverview.js';
import type { Logger } from '../../infra/logging/logger.js';
import { createHash } from 'crypto';

export class IngestProjectOverview {
  constructor(
    private scraper: ScraperPort,
    private markdown: MarkdownPort,
    private projectRepo: ProjectRepository,
    private chunker: ChunkerPort,
    _vectorIndex: VectorIndexPort,
    private logger: Logger
  ) {}

  async execute(githubUrl: string): Promise<string> {
    const projectId = this.generateProjectId(githubUrl);
    
    this.logger.info('Starting project ingestion', { githubUrl, projectId });

    const existing = await this.projectRepo.findById(projectId);
    if (existing) {
      this.logger.info('Project already exists', { projectId });
      return projectId;
    }

    const scrapedData = await this.scraper.scrape(githubUrl);

    const standardizedMarkdown = await this.markdown.standardize(scrapedData.rawHtml);

    const contentChecksum = createHash('sha256')
      .update(scrapedData.rawHtml)
      .digest('hex');

    const zreadUrl = `https://zread.ai${githubUrl.replace('https://github.com', '')}`;

    const project: ProjectOverview = {
      id: projectId,
      githubUrl,
      zreadUrl,
      title: scrapedData.title,
      description: scrapedData.description,
      rawHtml: scrapedData.rawHtml,
      markdown: standardizedMarkdown,
      metadata: scrapedData.metadata,
      contentChecksum,
      scrapedAt: new Date(),
      updatedAt: new Date(),
    };

    await this.projectRepo.save(project);

    this.logger.info('Project saved', { projectId });

    const chunks = await this.chunker.chunk(standardizedMarkdown, projectId);

    // TODO: Add embedding generation before indexing
    // await this.embedder.generateEmbeddings(chunks);
    // await this.vectorIndex.indexChunks(chunks);
    
    this.logger.info('Project ingestion completed (vector indexing skipped)', {
      projectId,
      chunkCount: chunks.length,
    });

    return projectId;
  }

  private generateProjectId(githubUrl: string): string {
    return createHash('sha256').update(githubUrl).digest('hex');
  }
}
