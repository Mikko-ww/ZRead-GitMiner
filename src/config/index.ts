import { z } from 'zod';
import { config as loadEnv } from 'dotenv';

loadEnv();

const configSchema = z.object({
  database: z.object({
    path: z.string().default('./output/zread-gitminer.db'),
    enableWAL: z.boolean().default(true),
  }),
  redis: z.object({
    host: z.string().default('localhost'),
    port: z.number().default(6379),
    password: z.string().optional(),
  }),
  scraper: z.object({
    userAgent: z.string().default('ZRead-GitMiner/0.1.0'),
    timeout: z.number().default(30000),
    maxRetries: z.number().default(3),
    headless: z.boolean().default(true),
    language: z.enum(['en', 'zh']).default('en'),
  }),
  queue: z.object({
    concurrency: z.number().default(5),
    maxJobsPerWorker: z.number().default(100),
  }),
  rag: z.object({
    chunkSize: z.number().default(800),
    chunkOverlap: z.number().default(200),
  }),
  logging: z.object({
    level: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  }),
});

export type Config = z.infer<typeof configSchema>;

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
