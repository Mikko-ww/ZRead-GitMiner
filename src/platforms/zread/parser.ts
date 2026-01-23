import * as cheerio from 'cheerio';
import { ZREAD_SELECTORS } from './selectors.js';
import type { ScrapedData } from '../../core/ports/ScraperPort.js';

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

function parseNumber(text: string): number | undefined {
  const cleaned = text.replace(/[^0-9.]/g, '');
  const num = parseFloat(cleaned);
  return isNaN(num) ? undefined : num;
}
