import TurndownService from 'turndown';
import { gfm } from 'turndown-plugin-gfm';
import type { MarkdownPort } from '../../../core/ports/MarkdownPort.js';
import type { Logger } from '../../logging/logger.js';

export class TurndownAdapter implements MarkdownPort {
  private turndown: TurndownService;

  constructor(private logger: Logger) {
    this.turndown = new TurndownService({
      headingStyle: 'atx',
      codeBlockStyle: 'fenced',
      bulletListMarker: '-',
      emDelimiter: '_',
    });

    this.turndown.use(gfm);

    this.turndown.addRule('removeScripts', {
      filter: ['script', 'style', 'noscript'],
      replacement: () => '',
    });
  }

  async htmlToMarkdown(html: string): Promise<string> {
    this.logger.debug('Converting HTML to Markdown', { htmlLength: html.length });
    
    const markdown = this.turndown.turndown(html);
    
    this.logger.debug('HTML converted to Markdown', { 
      htmlLength: html.length,
      markdownLength: markdown.length 
    });
    
    return markdown;
  }

  async standardize(markdown: string): Promise<string> {
    this.logger.debug('Standardizing Markdown', { length: markdown.length });
    
    let standardized = markdown
      .replace(/\r\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .replace(/[ \t]+$/gm, '')
      .trim();
    
    this.logger.debug('Markdown standardized', { 
      originalLength: markdown.length,
      standardizedLength: standardized.length 
    });
    
    return standardized;
  }
}
