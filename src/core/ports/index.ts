/**
 * index.ts
 * 
 * 端口模块导出 - 统一导出所有端口接口
 * 
 * 端口（Ports）是六边形架构的核心概念：
 * - 定义核心业务逻辑与外部世界的交互契约
 * - 核心层只依赖端口，不依赖具体实现
 * - 适配器（Adapters）实现端口接口
 */

export * from './RepositoryPort.js';
export * from './ScraperPort.js';
export * from './QueuePort.js';
export * from './MarkdownPort.js';
export * from './VectorIndexPort.js';
export * from './ChunkerPort.js';
export * from './EmbeddingPort.js';
