/**
 * parser.ts
 * 
 * zread.ai HTML 解析器
 * 
 * 主要职责：
 * - 解析 zread.ai 页面 HTML
 * - 提取项目标题、描述、内容
 * - 提取项目元数据（星标、语言等）
 * - 验证内容有效性
 * 
 * 设计说明：
 * - 使用 Cheerio 进行 HTML 解析
 * - 使用预定义的选择器提取内容
 * - 支持多个备选选择器
 * - 验证内容长度确保有效性
 */

import * as cheerio from 'cheerio';
import { ZREAD_SELECTORS } from './selectors.js';
import type { ScrapedData } from '../../core/ports/ScraperPort.js';

/**
 * 解析 zread.ai HTML
 * 
 * @param html - HTML 字符串
 * @param githubUrl - GitHub URL（可选，用于生成标题）
 * @returns 解析后的项目数据
 * @throws {Error} 当页面内容无效时
 */
export function parseZreadHtml(html: string, githubUrl?: string): ScrapedData {
  const $ = cheerio.load(html);

  const articleContent = $('article#article-content');
  
  if (articleContent.length === 0) {
    throw new Error('PROJECT_NOT_FOUND: No article content found on zread.ai page');
  }

  const contentHtml = articleContent.html() || '';
  const textContent = articleContent.text().trim();
  
  if (textContent.length < 50) {
    throw new Error('EMPTY_CONTENT: Article exists but has no meaningful content');
  }

  let title = findText($, ZREAD_SELECTORS.title) || 'Untitled Project';
  
  if (githubUrl) {
    const match = githubUrl.match(/github\.com\/([^\/]+)\/([^\/]+)/);
    if (match) {
      title = `${match[1]}&${match[2]}`;
    }
  }
  
  const description = findText($, ZREAD_SELECTORS.description) || '';

  const firstParagraph = articleContent.find('p').first().text().trim();
  const summary = firstParagraph || '';

  const starsText = $(ZREAD_SELECTORS.metadata.stars).first().text().trim();
  const forksText = $(ZREAD_SELECTORS.metadata.forks).first().text().trim();
  const language = $(ZREAD_SELECTORS.metadata.language).first().text().trim();
  const license = $(ZREAD_SELECTORS.metadata.license).first().text().trim();

  const topics: string[] = [];
  $(ZREAD_SELECTORS.metadata.topics).each((_, el) => {
    const topic = $(el).text().trim();
    if (topic) topics.push(topic);
  });

  const metadata: ScrapedData['metadata'] = {};
  
  const stars = parseNumber(starsText);
  if (stars !== undefined) metadata.stars = stars;
  
  const forks = parseNumber(forksText);
  if (forks !== undefined) metadata.forks = forks;
  
  if (language) metadata.language = language;
  if (topics.length > 0) metadata.topics = topics;
  if (license) metadata.license = license;

  return {
    title,
    description,
    summary,
    rawHtml: html,
    contentHtml,
    metadata,
  };
}

/**
 * 查找文本内容
 * 
 * 按优先级尝试多个选择器，返回第一个匹配的文本
 * 
 * @param $ - Cheerio 实例
 * @param selectors - 选择器或选择器数组
 * @returns 找到的文本，未找到返回空字符串
 */
function findText($: cheerio.CheerioAPI, selectors: string | readonly string[]): string {
  const selectorArray = Array.isArray(selectors) ? selectors : [selectors];
  
  for (const selector of selectorArray) {
    if (selector === 'meta[property="og:title"]' || selector === 'meta[name="description"]' || selector === 'meta[property="og:description"]') {
      const content = $(selector).attr('content');
      if (content?.trim()) return content.trim();
    } else if (selector === 'title') {
      const text = $(selector).text().trim();
      if (text) return text;
    } else {
      const text = $(selector).first().text().trim();
      if (text) return text;
    }
  }
  
  return '';
}

/**
 * 解析数字
 * 
 * 从文本中提取数字（移除非数字字符）
 * 
 * @param text - 包含数字的文本
 * @returns 解析后的数字，解析失败返回 undefined
 */
function parseNumber(text: string): number | undefined {
  const cleaned = text.replace(/[^0-9.]/g, '');
  const num = parseFloat(cleaned);
  return isNaN(num) ? undefined : num;
}
