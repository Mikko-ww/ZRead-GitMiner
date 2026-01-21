export { ZReadGitMinerSDK, createSDK } from './api/sdk/index.js';
export { createContainer, closeContainer } from './composition/container.js';
export type { Container } from './composition/container.js';

export type { ProjectOverview, ProjectMetadata } from './core/entities/ProjectOverview.js';
export type { VectorChunk, ChunkMetadata } from './core/entities/VectorChunk.js';
export type { ScrapingJob, JobStatus } from './core/entities/ScrapingJob.js';

export type { ScraperPort, ScrapedData } from './core/ports/ScraperPort.js';
export type { MarkdownPort } from './core/ports/MarkdownPort.js';
export type { ProjectRepository, ListOptions } from './core/ports/RepositoryPort.js';
export type { QueuePort } from './core/ports/QueuePort.js';
export type { ChunkerPort } from './core/ports/ChunkerPort.js';
export type { VectorIndexPort, VectorSearchResult } from './core/ports/VectorIndexPort.js';

export type { Config } from './config/index.js';
export type { Logger, LogLevel, LogContext } from './infra/logging/logger.js';
