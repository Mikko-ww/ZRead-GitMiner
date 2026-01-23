/**
 * TurndownAdapter.ts
 * 
 * Turndown HTML 到 Markdown 转换适配器 - 实现 MarkdownPort 接口
 * 
 * 主要职责：
 * - 将 HTML 转换为 Markdown
 * - 标准化 Markdown 格式
 * - 移除不需要的元素（脚本、样式、SVG）
 * - 支持 GitHub Flavored Markdown (GFM)
 * 
 * 技术细节：
 * - 使用 Turndown 库进行转换
 * - 使用 GFM 插件支持表格、删除线等
 * - 自定义规则过滤不需要的元素
 */

import TurndownService from 'turndown';
import { gfm } from '@joplin/turndown-plugin-gfm';
import type { MarkdownPort } from '../../../core/ports/MarkdownPort.js';
import type { Logger } from '../../logging/logger.js';

/**
 * Turndown 适配器实现
 */
export class TurndownAdapter implements MarkdownPort {
  private turndown: TurndownService;

  /**
   * 构造函数 - 初始化 Turndown 服务
   * 
   * 配置：
   * - ATX 风格标题（# ## ###）
   * - 围栏式代码块（```）
   * - 使用 - 作为列表标记
   * - 使用 _ 作为斜体标记
   */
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

  /**
   * 将 HTML 转换为 Markdown
   * 
   * @param html - HTML 字符串
   * @returns Markdown 字符串
   */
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

  /**
   * 标准化 Markdown 格式
   * 
   * 处理：
   * - 统一换行符为 \n
   * - 移除多余的空行（3+ 连续空行）
   * - 移除行尾空格
   * - 去除首尾空白
   * 
   * @param markdown - 原始 Markdown
   * @returns 标准化后的 Markdown
   */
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
