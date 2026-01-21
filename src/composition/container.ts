import { loadConfig } from '../config/index.js';
import { createLogger } from '../infra/logging/logger.js';
import { createDatabaseConnection } from '../infra/persistence/sqlite/connection.js';
import { ProjectRepositoryImpl } from '../infra/persistence/repositories/ProjectRepositoryImpl.js';
import { ChunkRepository } from '../infra/persistence/repositories/ChunkRepository.js';
import { VectorIndexImpl } from '../infra/persistence/vector/VectorIndexImpl.js';
import { CrawleeScraperAdapter } from '../infra/scraper/crawlee/CrawleeScraperAdapter.js';
import { TurndownAdapter } from '../infra/markdown/turndown/TurndownAdapter.js';
import { RemarkProcessor } from '../infra/markdown/remark/RemarkProcessor.js';
import { SimpleChunker } from '../infra/chunker/SimpleChunker.js';
import { BullMQAdapter } from '../infra/queue/bullmq/BullMQAdapter.js';
import { Worker } from '../infra/queue/bullmq/Worker.js';
import { IngestProjectOverview } from '../core/usecases/IngestProjectOverview.js';
import { PrepareRagArtifacts } from '../core/usecases/PrepareRagArtifacts.js';
import { ExportProjectMarkdown } from '../core/usecases/ExportProjectMarkdown.js';
import type { Config } from '../config/index.js';
import type { Logger } from '../infra/logging/logger.js';

export interface Container {
  config: Config;
  logger: Logger;
  projectRepository: ProjectRepositoryImpl;
  chunkRepository: ChunkRepository;
  vectorIndex: VectorIndexImpl;
  scraper: CrawleeScraperAdapter;
  markdownConverter: TurndownAdapter;
  markdownProcessor: RemarkProcessor;
  chunker: SimpleChunker;
  queue: BullMQAdapter;
  ingestUseCase: IngestProjectOverview;
  prepareRagUseCase: PrepareRagArtifacts;
  exportUseCase: ExportProjectMarkdown;
  worker: Worker;
}

export function createContainer(): Container {
  const config = loadConfig();
  const logger = createLogger(config.logging.level);
  const dbConnection = createDatabaseConnection(
    config.database.path,
    config.database.enableWAL,
    logger
  );

  const projectRepository = new ProjectRepositoryImpl(dbConnection.db, logger);
  const chunkRepository = new ChunkRepository(dbConnection.db, logger);
  const vectorIndex = new VectorIndexImpl(dbConnection.sqlite, logger);

  const scraper = new CrawleeScraperAdapter(config, logger);
  const markdownConverter = new TurndownAdapter(logger);
  const markdownProcessor = new RemarkProcessor(logger);
  const chunker = new SimpleChunker(config);

  const queue = new BullMQAdapter(config, logger);

  const markdownAdapter = {
    htmlToMarkdown: async (html: string) => markdownConverter.htmlToMarkdown(html),
    standardize: async (html: string) => {
      const markdown = await markdownConverter.htmlToMarkdown(html);
      return await markdownConverter.standardize(markdown);
    },
  };

  const ingestUseCase = new IngestProjectOverview(
    scraper,
    markdownAdapter,
    projectRepository,
    chunker,
    vectorIndex,
    logger
  );

  const prepareRagUseCase = new PrepareRagArtifacts(
    projectRepository,
    chunker,
    vectorIndex,
    logger
  );

  const exportUseCase = new ExportProjectMarkdown(
    projectRepository,
    logger
  );

  const worker = new Worker(config, logger, {
    scrapeAndPersist: async (githubUrl: string) => {
      return await ingestUseCase.execute(githubUrl);
    },
  });

  return {
    config,
    logger,
    projectRepository,
    chunkRepository,
    vectorIndex,
    scraper,
    markdownConverter,
    markdownProcessor,
    chunker,
    queue,
    ingestUseCase,
    prepareRagUseCase,
    exportUseCase,
    worker,
  };
}

export async function closeContainer(container: Container): Promise<void> {
  await container.scraper.close();
  await container.worker.stop();
  await container.queue.close();
  container.logger.info('Container closed');
}
