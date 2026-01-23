/**
 * EmbeddingPort.ts
 * 
 * 向量嵌入接口 - 定义文本向量化契约
 * 
 * 主要职责：
 * - 定义文本到向量的转换操作
 * - 支持批量生成嵌入
 * - 支持查询文本的向量化
 * 
 * 设计说明：
 * - 这是一个端口（Port），核心层通过此接口生成向量嵌入
 * - 支持不同的嵌入模型（Transformers.js、OpenAI 等）
 * - 使用 Float32Array 存储向量，节省内存
 */

import type { VectorChunk } from '../entities/VectorChunk.js';

/**
 * 向量嵌入接口
 */
export interface EmbeddingPort {
  /**
   * 为文本块生成向量嵌入
   * 
   * @param chunks - 文本块数组
   * @returns 带有嵌入的文本块数组
   */
  generateEmbeddings(chunks: VectorChunk[]): Promise<VectorChunk[]>;
  
  /**
   * 为查询文本生成向量嵌入
   * 
   * @param query - 查询文本
   * @returns 查询向量
   */
  generateQueryEmbedding(query: string): Promise<Float32Array>;
}
