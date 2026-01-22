import TurndownService from 'turndown';
import { gfm } from '@joplin/turndown-plugin-gfm';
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

    this.turndown.addRule('removeSvg', {
      filter: (node) => node.nodeName === 'SVG',
      replacement: () => '',
    });
  }

  async htmlToMarkdown(html: string): Promise<string> {
    this.logger.debug('Converting HTML to Markdown', { htmlLength: html.length });
    
    if (!html || html.trim().length === 0) {
      this.logger.warn('Empty HTML provided to htmlToMarkdown');
      return '';
    }
    
    try {
      const markdown = this.turndown.turndown(html);
      
      this.logger.debug('HTML converted to Markdown', { 
        htmlLength: html.length,
        markdownLength: markdown.length 
      });
      
      return markdown;
    } catch (error: any) {
      this.logger.error('Failed to convert HTML to Markdown', error, {
        htmlLength: html.length,
        htmlPreview: html.substring(0, 500),
        errorMessage: error.message,
        errorStack: error.stack
      });
      
      throw new Error(`HTML to Markdown conversion failed: ${error.message}`);
    }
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
