/**
 * VectorIndexImpl.ts
 * 
 * 向量索引实现 - 实现 VectorIndexPort 接口
 * 
 * 主要职责：
 * - 索引文本块的向量嵌入
 * - 执行向量相似度搜索
 * - 删除项目的所有向量
 * 
 * 技术细节：
 * - 使用 sqlite-vec 扩展进行向量搜索
 * - 使用事务确保批量操作的原子性
 * - 相似度 = 1 - 距离（距离越小越相似）
 */

import type Database from 'better-sqlite3';
import type { VectorIndexPort, VectorSearchResult } from '../../../core/ports/VectorIndexPort.js';
import type { VectorChunk } from '../../../core/entities/VectorChunk.js';
import type { Logger } from '../../logging/logger.js';

/**
 * 向量索引实现
 */
export class VectorIndexImpl implements VectorIndexPort {
  constructor(
    private sqlite: Database.Database,
    private logger: Logger
  ) {}

  /**
   * 索引文本块的向量
   * 
   * 使用事务批量插入，确保原子性
   * 
   * @param chunks - 带有嵌入的文本块数组
   * @throws {Error} 当块没有嵌入时
   */
  async indexChunks(chunks: VectorChunk[]): Promise<void> {
    const stmt = this.sqlite.prepare(`
      INSERT INTO vec_chunks (chunk_id, embedding)
      VALUES (?, ?)
    `);

    const insertMany = this.sqlite.transaction((chunks: VectorChunk[]) => {
      for (const chunk of chunks) {
        if (!chunk.embedding) {
          throw new Error(`Chunk ${chunk.id} has no embedding`);
        }
        stmt.run(chunk.id, chunk.embedding);
      }
    });

    insertMany(chunks);
    this.logger.info('Indexed vector chunks', { count: chunks.length });
  }

  /**
   * 向量相似度搜索
   * 
   * @param query - 查询向量
   * @param limit - 返回结果数量
   * @returns 搜索结果（按相似度降序）
   */
  async search(query: Float32Array, limit: number): Promise<VectorSearchResult[]> {
    const stmt = this.sqlite.prepare(`
      SELECT chunk_id, distance
      FROM vec_chunks
      WHERE embedding MATCH ?
      ORDER BY distance
      LIMIT ?
    `);

    const results = stmt.all(query, limit) as Array<{ chunk_id: string; distance: number }>;
    
    return results.map(r => ({
      chunk: { id: r.chunk_id } as VectorChunk,
      similarity: 1 - r.distance,
    }));
  }

  /**
   * 删除项目的所有向量
   * 
   * @param projectId - 项目 ID
   */
  async deleteByProjectId(projectId: string): Promise<void> {
    const chunkIds = this.sqlite.prepare(`
      SELECT id FROM chunks WHERE project_id = ?
    `).all(projectId) as Array<{ id: string }>;

    if (chunkIds.length === 0) {
      return;
    }

    const deleteStmt = this.sqlite.prepare(`
      DELETE FROM vec_chunks WHERE chunk_id = ?
    `);

    const deleteMany = this.sqlite.transaction((ids: string[]) => {
      for (const id of ids) {
        deleteStmt.run(id);
      }
    });

    deleteMany(chunkIds.map(c => c.id));
    this.logger.info('Deleted vector chunks for project', { projectId, count: chunkIds.length });
  }
}
