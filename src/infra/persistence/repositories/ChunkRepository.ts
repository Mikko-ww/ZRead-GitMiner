/**
 * ChunkRepository.ts
 * 
 * 文本块仓储实现 - 管理 RAG 文本块的持久化
 * 
 * 主要职责：
 * - 保存文本块到数据库
 * - 按项目 ID 查询文本块
 * - 删除项目的所有文本块
 * - 数据库行到实体的映射
 * 
 * 设计说明：
 * - 使用 Drizzle ORM 进行数据访问
 * - 支持批量插入
 * - 按位置排序返回块
 */

import { eq } from 'drizzle-orm';
import type { BetterSQLite3Database } from 'drizzle-orm/better-sqlite3';
import type { VectorChunk } from '../../../core/entities/VectorChunk.js';
import { chunks } from '../sqlite/schema.js';
import type { Logger } from '../../logging/logger.js';

/**
 * 文本块仓储
 */
export class ChunkRepository {
  constructor(
    private db: BetterSQLite3Database,
    private logger: Logger
  ) {}

  /**
   * 批量保存文本块
   * 
   * @param chunkList - 文本块数组
   */
  async saveChunks(chunkList: VectorChunk[]): Promise<void> {
    if (chunkList.length === 0) {
      return;
    }

    const insertStmt = this.db.insert(chunks);
    
    for (const chunk of chunkList) {
      insertStmt.values({
        id: chunk.id,
        projectId: chunk.projectId,
        content: chunk.content,
        position: chunk.position,
        metadata: chunk.metadata,
      }).run();
    }
    
    const firstChunk = chunkList[0];
    if (firstChunk) {
      this.logger.info('Chunks saved', { count: chunkList.length, projectId: firstChunk.projectId });
    }
  }

  /**
   * 按项目 ID 查询文本块
   * 
   * @param projectId - 项目 ID
   * @returns 文本块数组（按位置排序）
   */
  async findByProjectId(projectId: string): Promise<VectorChunk[]> {
    const results = this.db
      .select()
      .from(chunks)
      .where(eq(chunks.projectId, projectId))
      .orderBy(chunks.position)
      .all();
    
    return results.map(r => this.mapToEntity(r));
  }

  /**
   * 删除项目的所有文本块
   * 
   * @param projectId - 项目 ID
   */
  async deleteByProjectId(projectId: string): Promise<void> {
    this.db.delete(chunks).where(eq(chunks.projectId, projectId)).run();
    this.logger.info('Chunks deleted for project', { projectId });
  }

  private mapToEntity(row: any): VectorChunk {
    return {
      id: row.id,
      projectId: row.project_id,
      content: row.content,
      position: row.position,
      metadata: row.metadata,
      embedding: undefined,
    };
  }
}
