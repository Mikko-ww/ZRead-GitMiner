import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createContainer, closeContainer } from '../../composition/container.js';
import type { Container } from '../../composition/container.js';

describe('Lazy Initialization Integration Tests', () => {
  let container: Container;

  beforeEach(() => {
    container = createContainer();
  });

  afterEach(async () => {
    await closeContainer(container);
  });

  describe('Queue Lazy Initialization', () => {
    it('should not initialize queue on container creation', () => {
      expect(container._isQueueInitialized()).toBe(false);
    });

    it('should initialize queue on first access', () => {
      const queue = container.queue;
      
      expect(container._isQueueInitialized()).toBe(true);
      expect(queue).toBeDefined();
    });

    it('should return same queue instance on multiple accesses', () => {
      const queue1 = container.queue;
      const queue2 = container.queue;
      
      expect(queue1).toBe(queue2);
      expect(container._isQueueInitialized()).toBe(true);
    });
  });

  describe('Worker Lazy Initialization', () => {
    it('should not initialize worker on container creation', () => {
      expect(container._isWorkerInitialized()).toBe(false);
    });

    it('should initialize worker on first access', () => {
      const worker = container.worker;
      
      expect(container._isWorkerInitialized()).toBe(true);
      expect(worker).toBeDefined();
    });

    it('should return same worker instance on multiple accesses', () => {
      const worker1 = container.worker;
      const worker2 = container.worker;
      
      expect(worker1).toBe(worker2);
      expect(container._isWorkerInitialized()).toBe(true);
    });
  });

  describe('Container Close Behavior', () => {
    it('should close successfully without initializing queue or worker', async () => {
      expect(container._isQueueInitialized()).toBe(false);
      expect(container._isWorkerInitialized()).toBe(false);
      
      await expect(closeContainer(container)).resolves.not.toThrow();
    });

    it('should close queue if initialized', async () => {
      const queue = container.queue;
      expect(container._isQueueInitialized()).toBe(true);
      
      await expect(closeContainer(container)).resolves.not.toThrow();
    });

    it('should close worker if initialized', async () => {
      const worker = container.worker;
      expect(container._isWorkerInitialized()).toBe(true);
      
      await expect(closeContainer(container)).resolves.not.toThrow();
    });

    it('should close both queue and worker if both initialized', async () => {
      const queue = container.queue;
      const worker = container.worker;
      expect(container._isQueueInitialized()).toBe(true);
      expect(container._isWorkerInitialized()).toBe(true);
      
      await expect(closeContainer(container)).resolves.not.toThrow();
    });
  });

  describe('Scraper Lazy Initialization', () => {
    it('should create scraper adapter on container creation', () => {
      expect(container.scraper).toBeDefined();
    });

    it('should close scraper successfully even if never used', async () => {
      await expect(container.scraper.close()).resolves.not.toThrow();
    });
  });

  describe('Use Case Dependencies', () => {
    it('should have all use cases available immediately', () => {
      expect(container.ingestUseCase).toBeDefined();
      expect(container.prepareRagUseCase).toBeDefined();
      expect(container.exportUseCase).toBeDefined();
    });

    it('should have all repositories available immediately', () => {
      expect(container.projectRepository).toBeDefined();
      expect(container.chunkRepository).toBeDefined();
      expect(container.vectorIndex).toBeDefined();
    });

    it('should have all adapters available immediately', () => {
      expect(container.scraper).toBeDefined();
      expect(container.markdownConverter).toBeDefined();
      expect(container.markdownProcessor).toBeDefined();
      expect(container.chunker).toBeDefined();
    });
  });

  describe('Performance Characteristics', () => {
    it('should create container quickly without queue/worker', async () => {
      const startTime = Date.now();
      const testContainer = createContainer();
      const duration = Date.now() - startTime;
      
      expect(duration).toBeLessThan(100);
      expect(testContainer._isQueueInitialized()).toBe(false);
      expect(testContainer._isWorkerInitialized()).toBe(false);
      
      await closeContainer(testContainer);
    });

    it('should close container quickly without queue/worker', async () => {
      const testContainer = createContainer();
      
      const startTime = Date.now();
      await closeContainer(testContainer);
      const duration = Date.now() - startTime;
      
      expect(duration).toBeLessThan(100);
    });
  });
});
