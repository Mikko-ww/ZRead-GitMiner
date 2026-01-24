/**
 * RemarkProcessor.ts
 * 
 * Remark Markdown 处理器 - 使用 Remark 生态系统
 * 
 * 主要职责：
 * - 解析和重新格式化 Markdown
 * - 支持 GitHub Flavored Markdown (GFM)
 * - 标准化 Markdown 输出格式
 * 
 * 技术细节：
 * - 使用 remark 作为 Markdown 处理器
 * - 使用 remark-gfm 支持 GFM 扩展
 * - 使用 remark-stringify 生成标准化输出
 */

import { remark } from 'remark';
import remarkGfm from 'remark-gfm';
import remarkStringify from 'remark-stringify';
import type { Logger } from '../../logging/logger.js';

/**
 * Remark 处理器
 */
export class RemarkProcessor {
  private processor;

  /**
   * 构造函数 - 初始化 Remark 处理器
   * 
   * 配置：
   * - 使用 - 作为列表标记
   * - 使用 _ 作为斜体标记
   * - 使用围栏式代码块
   * - 递增列表标记（1. 2. 3.）
   */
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

  /**
   * 处理 Markdown
   * 
   * 解析并重新格式化 Markdown，确保格式一致性
   * 
   * @param markdown - 原始 Markdown
   * @returns 处理后的 Markdown
   */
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
