import { describe, it, expect } from 'vitest';
import { parseZreadHtml } from '../../platforms/zread/parser.js';

describe('Zread HTML Parser', () => {
  it('should parse basic HTML structure', () => {
    const html = `
      <html>
        <body>
          <h1>Test Project</h1>
          <p>This is a test description</p>
        </body>
      </html>
    `;

    const result = parseZreadHtml(html);

    expect(result.title).toBeTruthy();
    expect(result.rawHtml).toBe(html);
    expect(result.metadata).toBeDefined();
  });

  it('should handle missing metadata gracefully', () => {
    const html = `
      <html>
        <body>
          <h1>Minimal Project</h1>
        </body>
      </html>
    `;

    const result = parseZreadHtml(html);

    expect(result.title).toBeTruthy();
    expect(result.description).toBe('');
    expect(result.metadata).toBeDefined();
  });

  it('should extract metadata when present', () => {
    const html = `
      <html>
        <head>
          <meta property="og:title" content="Project with Metadata" />
          <meta property="og:description" content="This is a project description" />
        </head>
        <body>
          <h1>Project with Metadata</h1>
          <p>Description here</p>
          <div class="stars">1234</div>
          <div class="forks">567</div>
          <div class="language">TypeScript</div>
        </body>
      </html>
    `;

    const result = parseZreadHtml(html);

    expect(result.title).toBe('Project with Metadata');
    expect(result.description).toBe('This is a project description');
  });
});
