/**
 * ChunkerPort.ts
 * 
 * 文本分块接口 - 定义文本分块契约
 * 
 * 主要职责：
 * - 定义将长文本分割为小块的操作
 * - 支持 RAG 系统的文本预处理
 * 
 * 设计说明：
 * - 这是一个端口（Port），核心层通过此接口进行文本分块
 * - 支持不同的分块策略（固定大小、语义分块等）
 * - 分块结果包含元数据，用于提升检索质量
 */

import type { VectorChunk } from '../entities/VectorChunk.js';

/**
 * 文本分块接口
 */
export interface ChunkerPort {
  /**
   * 将 Markdown 文本分块
   * 
   * @param markdown - Markdown 文本
   * @param projectId - 所属项目 ID
   * @returns 文本块数组
   */
  chunk(markdown: string, projectId: string): Promise<VectorChunk[]>;
}
