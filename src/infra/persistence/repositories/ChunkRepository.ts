import { eq } from 'drizzle-orm';
import type { BetterSQLite3Database } from 'drizzle-orm/better-sqlite3';
import type { VectorChunk } from '../../../core/entities/VectorChunk.js';
import { chunks } from '../sqlite/schema.js';
import type { Logger } from '../../logging/logger.js';

export class ChunkRepository {
  constructor(
    private db: BetterSQLite3Database,
    private logger: Logger
  ) {}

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

  async findByProjectId(projectId: string): Promise<VectorChunk[]> {
    const results = this.db
      .select()
      .from(chunks)
      .where(eq(chunks.projectId, projectId))
      .orderBy(chunks.position)
      .all();
    
    return results.map(r => this.mapToEntity(r));
  }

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
