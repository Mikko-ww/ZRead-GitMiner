import type { ChunkerPort } from '../../core/ports/ChunkerPort.js';
import type { VectorChunk } from '../../core/entities/VectorChunk.js';
import type { Config } from '../../config/index.js';
import { createHash } from 'crypto';

export class SimpleChunker implements ChunkerPort {
  constructor(private config: Config) {}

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
