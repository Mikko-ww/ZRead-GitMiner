import { remark } from 'remark';
import remarkGfm from 'remark-gfm';
import remarkStringify from 'remark-stringify';
import type { Logger } from '../../logging/logger.js';

export class RemarkProcessor {
  private processor;

  constructor(private logger: Logger) {
    this.processor = remark()
      .use(remarkGfm)
      .use(remarkStringify, {
        bullet: '-',
        emphasis: '_',
        fences: true,
        incrementListMarker: true,
      });
  }

  async process(markdown: string): Promise<string> {
    this.logger.debug('Processing Markdown with Remark', { length: markdown.length });
    
    const result = await this.processor.process(markdown);
    const processed = String(result);
    
    this.logger.debug('Markdown processed with Remark', {
      originalLength: markdown.length,
      processedLength: processed.length
    });
    
    return processed;
  }
}
