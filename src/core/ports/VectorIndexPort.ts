import type { VectorChunk } from '../entities/VectorChunk.js';

export interface VectorIndexPort {
  indexChunks(chunks: VectorChunk[]): Promise<void>;
  search(query: Float32Array, limit: number): Promise<VectorSearchResult[]>;
  deleteByProjectId(projectId: string): Promise<void>;
}

export interface VectorSearchResult {
  chunk: VectorChunk;
  similarity: number;
}
