/**
 * VectorIndexPort.ts
 * 
 * 向量索引接口 - 定义向量存储和检索契约
 * 
 * 主要职责：
 * - 定义向量的存储和索引操作
 * - 支持相似度搜索
 * - 支持按项目删除向量
 * 
 * 设计说明：
 * - 这是一个端口（Port），核心层通过此接口进行向量操作
 * - 支持不同的向量数据库（sqlite-vec、Pinecone、Milvus 等）
 * - 搜索结果包含相似度分数
 */

import type { VectorChunk } from '../entities/VectorChunk.js';

/**
 * 向量索引接口
 */
export interface VectorIndexPort {
  /**
   * 索引文本块的向量
   * 
   * @param chunks - 带有嵌入的文本块数组
   */
  indexChunks(chunks: VectorChunk[]): Promise<void>;
  
  /**
   * 向量相似度搜索
   * 
   * @param query - 查询向量
   * @param limit - 返回结果数量
   * @returns 搜索结果数组（按相似度降序）
   */
  search(query: Float32Array, limit: number): Promise<VectorSearchResult[]>;
  
  /**
   * 删除项目的所有向量
   * 
   * @param projectId - 项目 ID
   */
  deleteByProjectId(projectId: string): Promise<void>;
}

/**
 * 向量搜索结果
 */
export interface VectorSearchResult {
  /** 匹配的文本块 */
  chunk: VectorChunk;
  
  /** 相似度分数（0-1，越大越相似） */
  similarity: number;
}
