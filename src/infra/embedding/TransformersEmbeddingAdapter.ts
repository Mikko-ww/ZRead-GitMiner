/**
 * TransformersEmbeddingAdapter.ts
 * 
 * Transformers.js 向量嵌入适配器 - 实现 EmbeddingPort 接口
 * 
 * 主要职责：
 * - 使用 Transformers.js 生成文本向量嵌入
 * - 支持批量处理文本块
 * - 支持查询文本的向量化
 * - 管理模型的懒加载和初始化
 * 
 * 技术细节：
 * - 模型：all-MiniLM-L6-v2（384 维向量）
 * - 池化策略：mean pooling
 * - 归一化：启用（便于余弦相似度计算）
 * - 本地运行，无需外部 API
 */

import { pipeline, env } from '@xenova/transformers';
import type { EmbeddingPort } from '../../core/ports/EmbeddingPort.js';
import type { VectorChunk } from '../../core/entities/VectorChunk.js';
import type { Logger } from '../logging/logger.js';

env.allowLocalModels = false;
env.useBrowserCache = false;

/**
 * Transformers.js 向量嵌入适配器
 */
export class TransformersEmbeddingAdapter implements EmbeddingPort {
  private embedder: any = null;
  private isInitialized = false;
  private readonly modelName = 'Xenova/all-MiniLM-L6-v2';

  constructor(private logger: Logger) {}

  /**
   * 初始化嵌入模型
   * 
   * 懒加载策略：只在首次使用时加载模型
   */
  private async initializeEmbedder(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    this.logger.info('Initializing embedding model', { model: this.modelName });
    
    try {
      this.embedder = await pipeline('feature-extraction', this.modelName);
      this.isInitialized = true;
      this.logger.info('Embedding model initialized successfully');
    } catch (error: any) {
      this.logger.error('Failed to initialize embedding model', error);
      throw new Error(`Embedding model initialization failed: ${error.message}`);
    }
  }

  /**
   * 为文本块生成向量嵌入
   * 
   * @param chunks - 文本块数组
   * @returns 带有嵌入的文本块数组
   */
  async generateEmbeddings(chunks: VectorChunk[]): Promise<VectorChunk[]> {
    await this.initializeEmbedder();

    this.logger.info('Generating embeddings for chunks', { count: chunks.length });

    const chunksWithEmbeddings: VectorChunk[] = [];

    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      if (!chunk) continue;
      
      try {
        const output = await this.embedder(chunk.content, {
          pooling: 'mean',
          normalize: true,
        });

        const embedding = new Float32Array(output.data);

        chunksWithEmbeddings.push({
          id: chunk.id,
          projectId: chunk.projectId,
          content: chunk.content,
          metadata: chunk.metadata,
          position: chunk.position,
          embedding,
        });

        if ((i + 1) % 10 === 0) {
          this.logger.debug('Embedding progress', {
            processed: i + 1,
            total: chunks.length,
          });
        }
      } catch (error: any) {
        this.logger.error('Failed to generate embedding for chunk', error, {
          chunkId: chunk.id,
          position: chunk.position,
        });
        throw new Error(`Embedding generation failed for chunk ${chunk.id}: ${error.message}`);
      }
    }

    this.logger.info('Embeddings generated successfully', {
      count: chunksWithEmbeddings.length,
      dimensions: chunksWithEmbeddings[0]?.embedding?.length || 0,
    });

    return chunksWithEmbeddings;
  }

  /**
   * 为查询文本生成向量嵌入
   * 
   * @param query - 查询文本
   * @returns 查询向量
   */
  async generateQueryEmbedding(query: string): Promise<Float32Array> {
    await this.initializeEmbedder();

    this.logger.debug('Generating query embedding', { queryLength: query.length });

    try {
      const output = await this.embedder(query, {
        pooling: 'mean',
        normalize: true,
      });

      return new Float32Array(output.data);
    } catch (error: any) {
      this.logger.error('Failed to generate query embedding', error);
      throw new Error(`Query embedding generation failed: ${error.message}`);
    }
  }
}
