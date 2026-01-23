/**
 * SimpleChunker.ts
 * 
 * 简单文本分块器 - 实现 ChunkerPort 接口
 * 
 * 主要职责：
 * - 将长 Markdown 文本分割为固定大小的块
 * - 支持块之间的重叠以保持上下文连续性
 * - 提取块的元数据（标题、代码标记等）
 * - 生成确定性的块 ID
 * 
 * 分块策略：
 * - 按行分割，避免截断单词
 * - 使用滑动窗口实现块重叠
 * - 提取 Markdown 标题作为上下文
 * - 检测代码块标记
 */

import type { ChunkerPort } from '../../core/ports/ChunkerPort.js';
import type { VectorChunk } from '../../core/entities/VectorChunk.js';
import type { Config } from '../../config/index.js';
import { createHash } from 'crypto';

/**
 * 简单文本分块器实现
 */
export class SimpleChunker implements ChunkerPort {
  constructor(private config: Config) {}

  /**
   * 将 Markdown 文本分块
   * 
   * 算法：
   * 1. 按行分割文本
   * 2. 逐行累积直到达到块大小
   * 3. 创建块并保留重叠部分
   * 4. 继续处理剩余行
   * 
   * @param markdown - Markdown 文本
   * @param projectId - 所属项目 ID
   * @returns 文本块数组
   */
  async chunk(markdown: string, projectId: string): Promise<VectorChunk[]> {
    const { chunkSize, chunkOverlap } = this.config.rag;
    const chunks: VectorChunk[] = [];

    const lines = markdown.split('\n');
    let currentChunk = '';
    let chunkIndex = 0;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const potentialChunk = currentChunk + (currentChunk ? '\n' : '') + line;

      if (potentialChunk.length >= chunkSize) {
        if (currentChunk) {
          chunks.push(this.createChunk(currentChunk, projectId, chunkIndex));
          chunkIndex++;
        }

        const overlapStart = Math.max(0, currentChunk.length - chunkOverlap);
        currentChunk = currentChunk.slice(overlapStart) + '\n' + line;
      } else {
        currentChunk = potentialChunk;
      }
    }

    if (currentChunk.trim()) {
      chunks.push(this.createChunk(currentChunk, projectId, chunkIndex));
    }

    return chunks;
  }

  /**
   * 创建文本块
   * 
   * @param content - 块内容
   * @param projectId - 项目 ID
   * @param index - 块索引
   * @returns 文本块对象
   */
  private createChunk(
    content: string,
    projectId: string,
    index: number
  ): VectorChunk {
    const chunkId = createHash('sha256')
      .update(`${projectId}-${index}-${content}`)
      .digest('hex');

    const metadata: any = {
      tokenCount: Math.ceil(content.length / 4),
      headings: this.extractHeadings(content),
      hasCode: content.includes('```'),
    };

    return {
      id: chunkId,
      projectId,
      content,
      embedding: undefined,
      metadata,
      position: index,
    };
  }

  /**
   * 提取 Markdown 标题
   * 
   * 用于保持块的上下文信息
   * 
   * @param content - 文本内容
   * @returns 标题数组
   */
  private extractHeadings(content: string): string[] {
    const headings: string[] = [];
    const lines = content.split('\n');
    
    for (const line of lines) {
      if (line.startsWith('#')) {
        const heading = line.replace(/^#+\s*/, '').trim();
        if (heading) headings.push(heading);
      }
    }
    
    return headings;
  }
}
