import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { createLogger } from '../../infra/logging/logger.js';
import { TurndownAdapter } from '../../infra/markdown/turndown/TurndownAdapter.js';

describe('TurndownAdapter', () => {
  let adapter: TurndownAdapter;
  let logger: ReturnType<typeof createLogger>;

  beforeAll(() => {
    logger = createLogger('error');
    adapter = new TurndownAdapter(logger);
  });

  it('should convert HTML to Markdown', async () => {
    const html = '<h1>Title</h1><p>Paragraph</p>';
    const markdown = await adapter.htmlToMarkdown(html);

    expect(markdown).toContain('# Title');
    expect(markdown).toContain('Paragraph');
  });

  it('should standardize markdown formatting', async () => {
    const markdown = 'Line 1\n\n\n\nLine 2   \n\n\nLine 3';
    const standardized = await adapter.standardize(markdown);

    expect(standardized).not.toContain('\n\n\n');
    expect(standardized).not.toMatch(/[ \t]+$/m);
  });

  it('should remove script tags', async () => {
    const html = '<h1>Title</h1><script>alert("xss")</script><p>Content</p>';
    const markdown = await adapter.htmlToMarkdown(html);

    expect(markdown).not.toContain('alert');
    expect(markdown).not.toContain('script');
  });
});
