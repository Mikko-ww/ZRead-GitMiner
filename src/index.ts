/**
 * index.ts
 * 
 * 主入口文件 - 导出公共 API
 * 
 * 主要职责：
 * - 导出 SDK 和工厂函数
 * - 导出依赖注入容器
 * - 导出核心类型定义
 * - 导出配置和日志类型
 * 
 * 使用说明：
 * - 外部应用应该通过此文件导入所需的类型和函数
 * - 不要直接导入内部模块，以保持 API 稳定性
 */

export { ZReadGitMinerSDK, createSDK } from './api/sdk/index.js';
export { createContainer, closeContainer } from './composition/container.js';
export type { Container } from './composition/container.js';

export type { ProjectOverview, ProjectMetadata } from './core/entities/ProjectOverview.js';
export type { VectorChunk, ChunkMetadata } from './core/entities/VectorChunk.js';
export type { ScrapingJob, JobStatus } from './core/entities/ScrapingJob.js';

export type { ScraperPort, ScrapedData } from './core/ports/ScraperPort.js';
export type { MarkdownPort } from './core/ports/MarkdownPort.js';
export type { ProjectRepository, ListOptions } from './core/ports/RepositoryPort.js';
export type { QueuePort, QueueStats, FailedJobInfo } from './core/ports/QueuePort.js';
export type { ChunkerPort } from './core/ports/ChunkerPort.js';
export type { VectorIndexPort, VectorSearchResult } from './core/ports/VectorIndexPort.js';

export type { Config } from './config/index.js';
export type { Logger, LogLevel, LogContext } from './infra/logging/logger.js';
