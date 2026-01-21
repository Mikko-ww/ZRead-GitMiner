import { describe, it, expect } from 'vitest';
import { SimpleChunker } from '../../infra/chunker/SimpleChunker.js';
import { loadConfig } from '../../config/index.js';

describe('SimpleChunker', () => {
  const config = loadConfig();
  const chunker = new SimpleChunker(config);

  it('should chunk markdown into smaller pieces', async () => {
    const markdown = `# Title

This is a paragraph with some content.

## Section 1

More content here.

## Section 2

Even more content.`;

    const chunks = await chunker.chunk(markdown, 'test-project-id');

    expect(chunks.length).toBeGreaterThan(0);
    expect(chunks[0].projectId).toBe('test-project-id');
    expect(chunks[0].content).toBeTruthy();
  });

  it('should extract headings from chunks', async () => {
    const markdown = `# Main Title

Content here.

## Subtitle

More content.`;

    const chunks = await chunker.chunk(markdown, 'test-project-id');

    const hasHeadings = chunks.some(chunk => chunk.metadata.headings.length > 0);
    expect(hasHeadings).toBe(true);
  });

  it('should detect code blocks', async () => {
    const markdown = `# Code Example

\`\`\`javascript
console.log('hello');
\`\`\``;

    const chunks = await chunker.chunk(markdown, 'test-project-id');

    const hasCode = chunks.some(chunk => chunk.metadata.hasCode);
    expect(hasCode).toBe(true);
  });
});
