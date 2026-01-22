import type { VectorChunk } from '../entities/VectorChunk.js';

export interface EmbeddingPort {
  generateEmbeddings(chunks: VectorChunk[]): Promise<VectorChunk[]>;
  generateQueryEmbedding(query: string): Promise<Float32Array>;
}
