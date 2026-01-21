import { AppError } from './AppError.js';

export class ScraperError extends AppError {
  readonly code = 'SCRAPER_ERROR';

  constructor(message: string, context?: Record<string, any>) {
    super(message, 500, context);
  }
}

export class SelectorNotFoundError extends AppError {
  readonly code = 'SELECTOR_NOT_FOUND';
  
  constructor(selector: string, url: string) {
    super(`Selector "${selector}" not found`, 500, { selector, url });
  }
}

export class PageTimeoutError extends AppError {
  readonly code = 'PAGE_TIMEOUT';
  
  constructor(url: string, timeout: number) {
    super(`Page load timeout after ${timeout}ms`, 500, { url, timeout });
  }
}

export class RateLimitError extends AppError {
  readonly code = 'RATE_LIMIT';
  
  constructor(url: string, retryAfter?: number) {
    super('Rate limit exceeded', 429, { url, retryAfter });
  }
}
