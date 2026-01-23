/**
 * container.ts
 * 
 * 依赖注入容器 - 六边形架构的组合根（Composition Root）
 * 
 * 主要职责：
 * - 创建和配置所有应用程序组件
 * - 管理组件之间的依赖关系
 * - 实现依赖注入（Dependency Injection）
 * - 确保单一职责原则和依赖倒置原则
 * 
 * 架构说明：
 * - 这是整个应用的"接线板"，所有依赖关系在此处连接
 * - 核心层（Use Cases）只依赖接口（Ports），不依赖具体实现
 * - 基础设施层（Adapters）实现接口，在此处注入到核心层
 * - 遵循六边形架构的端口与适配器模式
 * 
 * 组件分层：
 * 1. 配置层：加载环境变量和配置
 * 2. 基础设施层：数据库、日志、爬虫、队列等适配器
 * 3. 核心层：业务用例（Use Cases）
 * 4. 工作进程：后台任务处理器
 */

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
import { TransformersEmbeddingAdapter } from '../infra/embedding/TransformersEmbeddingAdapter.js';
import { BullMQAdapter } from '../infra/queue/bullmq/BullMQAdapter.js';
import { Worker } from '../infra/queue/bullmq/Worker.js';
import { IngestProjectOverview } from '../core/usecases/IngestProjectOverview.js';
import { PrepareRagArtifacts } from '../core/usecases/PrepareRagArtifacts.js';
import { ExportProjectMarkdown } from '../core/usecases/ExportProjectMarkdown.js';
import type { Config } from '../config/index.js';
import type { Logger } from '../infra/logging/logger.js';

/**
 * 容器接口 - 定义所有可用的应用程序组件
 * 
 * 包含三类组件：
 * 1. 基础设施适配器（数据库、爬虫、队列等）
 * 2. 核心业务用例（项目抓取、RAG 准备、导出等）
 * 3. 配置和日志组件
 */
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
  embedder: TransformersEmbeddingAdapter;
  queue: BullMQAdapter;
  ingestUseCase: IngestProjectOverview;
  prepareRagUseCase: PrepareRagArtifacts;
  exportUseCase: ExportProjectMarkdown;
  worker: Worker;
  _isQueueInitialized: () => boolean;
  _isWorkerInitialized: () => boolean;
}

/**
 * 创建依赖注入容器
 * 
 * 初始化流程：
 * 1. 加载配置（从环境变量和配置文件）
 * 2. 创建日志记录器
 * 3. 初始化数据库连接
 * 4. 创建基础设施适配器（仓储、爬虫、队列等）
 * 5. 组装核心业务用例（注入所需依赖）
 * 6. 创建后台工作进程
 * 
 * 依赖关系：
 * - Use Cases 依赖 Ports（接口）
 * - Adapters 实现 Ports
 * - Container 将 Adapters 注入到 Use Cases
 * 
 * @returns 完整配置的容器实例，包含所有应用组件
 * 
 * @example
 * const container = createContainer();
 * const projectId = await container.ingestUseCase.execute(githubUrl);
 * await closeContainer(container);
 */
export function createContainer(): Container {
  // 第 1 步：加载配置和创建日志记录器
  const config = loadConfig();
  const logger = createLogger(config.logging.level);
  
  // 第 2 步：初始化数据库连接
  const dbConnection = createDatabaseConnection(
    config.database.path,
    config.database.enableWAL,
    logger
  );

  // 第 3 步：创建数据访问层适配器（仓储模式）
  const projectRepository = new ProjectRepositoryImpl(dbConnection.db, logger);
  const chunkRepository = new ChunkRepository(dbConnection.db, logger);
  const vectorIndex = new VectorIndexImpl(dbConnection.sqlite, logger);

  // 第 4 步：创建基础设施适配器
  const scraper = new CrawleeScraperAdapter(config, logger);
  const markdownConverter = new TurndownAdapter(logger);
  const markdownProcessor = new RemarkProcessor(logger);
  const chunker = new SimpleChunker(config);
  const embedder = new TransformersEmbeddingAdapter(logger);

  // 第 5 步：延迟初始化 Queue 和 Worker（只在需要时创建）
  let _queue: BullMQAdapter | null = null;
  let _worker: Worker | null = null;

  // 第 6 步：创建 Markdown 适配器（组合多个转换器）
  const markdownAdapter = {
    htmlToMarkdown: async (html: string) => markdownConverter.htmlToMarkdown(html),
    standardize: async (html: string) => {
      const markdown = await markdownConverter.htmlToMarkdown(html);
      return await markdownConverter.standardize(markdown);
    },
  };

  // 第 7 步：组装核心业务用例（依赖注入）
  const prepareRagUseCase = new PrepareRagArtifacts(
    projectRepository,
    chunker,
    embedder,
    vectorIndex,
    logger
  );

  const exportUseCase = new ExportProjectMarkdown(
    projectRepository,
    logger
  );

  const container = {
    config,
    logger,
    projectRepository,
    chunkRepository,
    vectorIndex,
    scraper,
    markdownConverter,
    markdownProcessor,
    chunker,
    embedder,
    ingestUseCase: null as any,
    prepareRagUseCase,
    exportUseCase,
    
    get queue(): BullMQAdapter {
      if (!_queue) {
        logger.info('Lazy initializing BullMQ queue');
        _queue = new BullMQAdapter(config, logger);
      }
      return _queue;
    },
    
    get worker(): Worker {
      if (!_worker) {
        logger.info('Lazy initializing Worker');
        
        const createIsolatedScraperForTask = async (githubUrl: string): Promise<string> => {
          const taskScraper = new CrawleeScraperAdapter(config, logger);
          const taskIngestUseCase = new IngestProjectOverview(
            taskScraper,
            markdownAdapter,
            projectRepository,
            chunker,
            embedder,
            vectorIndex,
            logger
          );
          
          try {
            return await taskIngestUseCase.execute(githubUrl);
          } finally {
            await taskScraper.close();
          }
        };
        
        _worker = new Worker(config, logger, {
          scrapeAndPersist: createIsolatedScraperForTask,
        });
      }
      return _worker;
    },
    
    _isQueueInitialized: () => _queue !== null,
    _isWorkerInitialized: () => _worker !== null,
  };

  container.ingestUseCase = new IngestProjectOverview(
    scraper,
    markdownAdapter,
    projectRepository,
    chunker,
    embedder,
    vectorIndex,
    logger
  );

  return container;
}

/**
 * 关闭容器并清理资源
 * 
 * 清理流程：
 * 1. 关闭爬虫（释放浏览器实例）
 * 2. 停止后台工作进程
 * 3. 关闭任务队列连接
 * 4. 记录关闭日志
 * 
 * 注意：数据库连接使用 better-sqlite3（同步库），无需显式关闭
 * 
 * @param container - 要关闭的容器实例
 * 
 * @example
 * const container = createContainer();
 * try {
 *   // 使用容器...
 * } finally {
 *   await closeContainer(container);
 * }
 */
export async function closeContainer(container: Container): Promise<void> {
  await container.scraper.close();
  
  if (container._isWorkerInitialized()) {
    await container.worker.stop();
  }
  
  if (container._isQueueInitialized()) {
    await container.queue.close();
  }
  
  container.logger.info('Container closed');
}
