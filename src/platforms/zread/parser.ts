import * as cheerio from 'cheerio';
import { ZREAD_SELECTORS } from './selectors.js';
import type { ScrapedData } from '../../core/ports/ScraperPort.js';

export function parseZreadHtml(html: string): ScrapedData {
  const $ = cheerio.load(html);

  const title = $(ZREAD_SELECTORS.title).first().text().trim() || 'Untitled Project';
  const description = $(ZREAD_SELECTORS.description).first().text().trim() || '';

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
    rawHtml: html,
    metadata,
  };
}

function parseNumber(text: string): number | undefined {
  const cleaned = text.replace(/[^0-9.]/g, '');
  const num = parseFloat(cleaned);
  return isNaN(num) ? undefined : num;
}
