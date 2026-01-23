import { describe, it, expect } from 'vitest';
import { parseZreadHtml } from '../../platforms/zread/parser.js';

describe('Zread HTML Parser', () => {
  it('should parse basic HTML structure', () => {
    const html = `
      <html>
        <body>
          <article id="article-content">
            <h1>Test Project</h1>
            <p>This is a test description with enough content to pass validation. Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
          </article>
        </body>
      </html>
    `;

    const result = parseZreadHtml(html);

    expect(result.title).toBeTruthy();
    expect(result.rawHtml).toBe(html);
    expect(result.contentHtml).toBeTruthy();
    expect(result.metadata).toBeDefined();
  });

  it('should handle missing metadata gracefully', () => {
    const html = `
      <html>
        <body>
          <article id="article-content">
            <h1>Minimal Project</h1>
            <p>This is a minimal project with just enough content to pass the validation check.</p>
          </article>
        </body>
      </html>
    `;

    const result = parseZreadHtml(html);

    expect(result.title).toBeTruthy();
    expect(result.description).toBe('');
    expect(result.contentHtml).toBeTruthy();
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
          <article id="article-content">
            <h1>Project with Metadata</h1>
            <p>Description here with enough content to pass validation checks and tests.</p>
            <div class="stars">1234</div>
            <div class="forks">567</div>
            <div class="language">TypeScript</div>
          </article>
        </body>
      </html>
    `;

    const result = parseZreadHtml(html);

    expect(result.title).toBe('Project with Metadata');
    expect(result.description).toBe('This is a project description');
    expect(result.contentHtml).toBeTruthy();
  });
});
