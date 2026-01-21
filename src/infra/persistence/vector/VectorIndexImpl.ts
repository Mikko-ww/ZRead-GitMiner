import type Database from 'better-sqlite3';
import type { VectorIndexPort, VectorSearchResult } from '../../../core/ports/VectorIndexPort.js';
import type { VectorChunk } from '../../../core/entities/VectorChunk.js';
import type { Logger } from '../../logging/logger.js';

export class VectorIndexImpl implements VectorIndexPort {
  constructor(
    private sqlite: Database.Database,
    private logger: Logger
  ) {}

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
