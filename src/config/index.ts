/**
 * index.ts
 * 
 * 应用配置管理模块 - 统一管理所有配置项
 * 
 * 主要职责：
 * - 从环境变量加载配置
 * - 使用 Zod 进行配置验证和类型推断
 * - 提供默认值确保配置完整性
 * - 导出类型安全的配置对象
 * 
 * 配置分类：
 * - database: 数据库连接配置（SQLite）
 * - redis: Redis 连接配置（用于任务队列）
 * - scraper: 爬虫行为配置（超时、重试、语言等）
 * - queue: 任务队列配置（并发数、任务限制）
 * - rag: RAG 数据处理配置（分块大小、重叠等）
 * - logging: 日志级别配置
 */

import { z } from 'zod';
import { config as loadEnv } from 'dotenv';

loadEnv();

/**
 * 配置模式定义 - 使用 Zod 进行运行时验证
 * 
 * 所有配置项都有合理的默认值，确保在没有环境变量时也能正常运行
 */
const configSchema = z.object({
  // 数据库配置
  database: z.object({
    path: z.string().default('./output/zread-gitminer.db'), // SQLite 数据库文件路径
    enableWAL: z.boolean().default(true), // 启用 Write-Ahead Logging 提升性能
  }),
  // Redis 配置（用于 BullMQ 任务队列）
  redis: z.object({
    host: z.string().default('localhost'),
    port: z.number().default(6379),
    password: z.string().optional(),
  }),
  // 爬虫配置
  scraper: z.object({
    userAgent: z.string().default('ZRead-GitMiner/0.1.0'), // HTTP User-Agent
    timeout: z.number().default(30000), // 页面加载超时（毫秒）
    maxRetries: z.number().default(3), // 最大重试次数
    headless: z.boolean().default(true), // 无头浏览器模式
    language: z.enum(['en', 'zh']).default('en'), // 抓取语言：英文或中文
    maxConcurrency: z.number().default(1), // Crawlee 最大并发数（建议设为 1）
  }),
  // 任务队列配置
  queue: z.object({
    concurrency: z.number().default(5), // 并发处理任务数
    maxJobsPerWorker: z.number().default(100), // 每个 Worker 最大任务数
  }),
  // RAG 数据处理配置
  rag: z.object({
    chunkSize: z.number().default(800), // 文本块大小（字符数）
    chunkOverlap: z.number().default(200), // 文本块重叠大小（保持上下文连续性）
  }),
  // 日志配置
  logging: z.object({
    level: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  }),
});

/**
 * 配置类型 - 从 Zod schema 自动推断
 */
export type Config = z.infer<typeof configSchema>;

/**
 * 加载并验证配置
 * 
 * 从环境变量读取配置，使用 Zod 进行验证和类型转换
 * 如果验证失败会抛出详细的错误信息
 * 
 * @returns 验证后的配置对象
 * @throws {ZodError} 当配置验证失败时
 * 
 * @example
 * const config = loadConfig();
 * console.log(config.database.path); // './output/zread-gitminer.db'
 */
export function loadConfig(): Config {
  return configSchema.parse({
    database: {
      path: process.env.DB_PATH,
      enableWAL: process.env.DB_WAL !== 'false',
    },
    redis: {
      host: process.env.REDIS_HOST,
      port: process.env.REDIS_PORT ? parseInt(process.env.REDIS_PORT) : undefined,
      password: process.env.REDIS_PASSWORD,
    },
    scraper: {
      userAgent: process.env.SCRAPER_USER_AGENT,
      timeout: process.env.SCRAPER_TIMEOUT ? parseInt(process.env.SCRAPER_TIMEOUT) : undefined,
      maxRetries: process.env.SCRAPER_MAX_RETRIES ? parseInt(process.env.SCRAPER_MAX_RETRIES) : undefined,
      headless: process.env.SCRAPER_HEADLESS !== 'false',
      language: (process.env.SCRAPER_LANGUAGE === 'zh' ? 'zh' : 'en') as 'en' | 'zh',
      maxConcurrency: process.env.SCRAPER_MAX_CONCURRENCY ? parseInt(process.env.SCRAPER_MAX_CONCURRENCY) : undefined,
    },
    queue: {
      concurrency: process.env.QUEUE_CONCURRENCY ? parseInt(process.env.QUEUE_CONCURRENCY) : undefined,
      maxJobsPerWorker: process.env.QUEUE_MAX_JOBS ? parseInt(process.env.QUEUE_MAX_JOBS) : undefined,
    },
    rag: {
      chunkSize: process.env.RAG_CHUNK_SIZE ? parseInt(process.env.RAG_CHUNK_SIZE) : undefined,
      chunkOverlap: process.env.RAG_CHUNK_OVERLAP ? parseInt(process.env.RAG_CHUNK_OVERLAP) : undefined,
    },
    logging: {
      level: (process.env.LOG_LEVEL as any) || 'info',
    },
  });
}
