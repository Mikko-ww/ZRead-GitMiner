/**
 * ScraperError.ts
 * 
 * 爬虫相关错误定义
 * 
 * 错误类型：
 * - ScraperError: 通用爬虫错误
 * - SelectorNotFoundError: CSS 选择器未找到
 * - PageTimeoutError: 页面加载超时
 * - RateLimitError: 触发速率限制
 */

import { AppError } from './AppError.js';

/**
 * 通用爬虫错误
 */
export class ScraperError extends AppError {
  readonly code = 'SCRAPER_ERROR';

  constructor(message: string, context?: Record<string, any>) {
    super(message, 500, context);
  }
}

/**
 * CSS 选择器未找到错误
 * 
 * 当页面结构变化导致选择器失效时抛出
 */
export class SelectorNotFoundError extends AppError {
  readonly code = 'SELECTOR_NOT_FOUND';
  
  constructor(selector: string, url: string) {
    super(`Selector "${selector}" not found`, 500, { selector, url });
  }
}

/**
 * 页面加载超时错误
 */
export class PageTimeoutError extends AppError {
  readonly code = 'PAGE_TIMEOUT';
  
  constructor(url: string, timeout: number) {
    super(`Page load timeout after ${timeout}ms`, 500, { url, timeout });
  }
}

/**
 * 速率限制错误
 * 
 * 当触发目标网站的速率限制时抛出
 */
export class RateLimitError extends AppError {
  readonly code = 'RATE_LIMIT';
  
  constructor(url: string, retryAfter?: number) {
    super('Rate limit exceeded', 429, { url, retryAfter });
  }
}
