import type { VectorChunk } from '../entities/VectorChunk.js';

export interface ChunkerPort {
  chunk(markdown: string, projectId: string): Promise<VectorChunk[]>;
}
