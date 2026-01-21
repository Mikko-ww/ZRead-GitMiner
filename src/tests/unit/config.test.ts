import { describe, it, expect } from 'vitest';
import { loadConfig } from '../../config/index.js';

describe('Configuration', () => {
  it('should load default configuration', () => {
    const config = loadConfig();

    expect(config).toBeDefined();
    expect(config.database).toBeDefined();
    expect(config.redis).toBeDefined();
    expect(config.scraper).toBeDefined();
    expect(config.queue).toBeDefined();
    expect(config.rag).toBeDefined();
    expect(config.logging).toBeDefined();
  });

  it('should have valid default values', () => {
    const config = loadConfig();

    expect(config.database.path).toBeTruthy();
    expect(config.redis.host).toBeTruthy();
    expect(config.redis.port).toBeGreaterThan(0);
    expect(config.scraper.timeout).toBeGreaterThan(0);
    expect(config.queue.concurrency).toBeGreaterThan(0);
    expect(config.rag.chunkSize).toBeGreaterThan(0);
  });

  it('should have valid RAG configuration', () => {
    const config = loadConfig();

    expect(config.rag.chunkSize).toBeGreaterThan(config.rag.chunkOverlap);
    expect(config.rag.chunkOverlap).toBeGreaterThanOrEqual(0);
  });
});
