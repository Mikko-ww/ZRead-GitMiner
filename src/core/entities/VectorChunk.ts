export interface VectorChunk {
  id: string;
  projectId: string; // FK to ProjectOverview
  content: string;
  embedding?: Float32Array | undefined;
  metadata: ChunkMetadata;
  position: number; // Chunk order
}

export interface ChunkMetadata {
  tokenCount: number;
  headings: string[]; // Hierarchical context
  hasCode: boolean;
  language?: string;
}
