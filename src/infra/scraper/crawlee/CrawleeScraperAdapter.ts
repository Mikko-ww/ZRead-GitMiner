import { PlaywrightCrawler, log, Configuration } from 'crawlee';
import { randomUUID } from 'crypto';
import type { ScraperPort, ScrapedData } from '../../../core/ports/ScraperPort.js';
import { buildZreadUrl } from '../../../platforms/zread/selectors.js';
import { parseZreadHtml } from '../../../platforms/zread/parser.js';
import { PageTimeoutError, RateLimitError } from '../../../core/errors/ScraperError.js';
import type { Logger } from '../../logging/logger.js';
import type { Config } from '../../../config/index.js';

export class CrawleeScraperAdapter implements ScraperPort {
  constructor(
    private config: Config,
    private logger: Logger
  ) {
    log.setLevel(log.LEVELS.WARNING);
    this.logger.debug('CrawleeScraperAdapter created');
  }

  async scrape(githubUrl: string): Promise<ScrapedData> {
    const zreadUrl = buildZreadUrl(githubUrl);
    const language = this.config.scraper.language;
    const locale = language === 'zh' ? 'zh-CN' : 'en-US';
    const acceptLanguage = language === 'zh' 
      ? 'zh-CN,zh;q=0.9,en;q=0.8' 
      : 'en-US,en;q=0.9';
    
    const storageId = `scrape-${randomUUID()}`;
    
    this.logger.info('Starting scrape', { githubUrl, zreadUrl, language, storageId });

    let scrapedData: ScrapedData | null = null;
    let scrapeError: Error | null = null;

    const crawlerConfig = new Configuration({
      persistStorage: false,
      storageClientOptions: {
        localDataDirectory: `/tmp/crawlee-storage-${storageId}`,
      },
    });

    const crawler = new PlaywrightCrawler({
      launchContext: {
        launchOptions: {
          headless: this.config.scraper.headless,
          locale,
        },
      },
      maxConcurrency: 1,
      maxRequestsPerCrawl: 1,
      maxRequestRetries: this.config.scraper.maxRetries,
      requestHandlerTimeoutSecs: this.config.scraper.timeout / 1000,
      preNavigationHooks: [
        async ({ page }) => {
          await page.setExtraHTTPHeaders({
            'Accept-Language': acceptLanguage,
            'User-Agent': this.config.scraper.userAgent,
          });
        },
      ],
      requestHandler: async ({ page, request }) => {
        try {
          const childLogger = this.logger.child({ url: request.url, language });
          
          await page.waitForLoadState('domcontentloaded', { 
            timeout: this.config.scraper.timeout 
          });
          
          await page.waitForTimeout(2000);

          const html = await page.content();
          scrapedData = parseZreadHtml(html, githubUrl);

          childLogger.info('Scrape successful', { 
            titleLength: scrapedData.title.length,
            htmlSize: html.length,
            language
          });
        } catch (err: any) {
          scrapeError = err;  
          if (err.name === 'TimeoutError') {
            throw new PageTimeoutError(request.url, this.config.scraper.timeout);
          }
          
          if (err.message?.includes('429') || err.message?.includes('rate limit')) {
            throw new RateLimitError(request.url);
          }
          
          throw err;
        }
      },
      failedRequestHandler: async ({ request }, error) => {
        this.logger.error('Scrape failed', error, { url: request.url, language });
        scrapeError = error;
      },
    }, crawlerConfig);

    try {
      await crawler.run([zreadUrl]);
      await crawler.teardown();
    } catch (error: any) {
      this.logger.error('Crawler run failed', error, { githubUrl, zreadUrl });
      try {
        await crawler.teardown();
      } catch (teardownError) {
        this.logger.error('Crawler teardown failed', teardownError as Error);
      }
      throw error;
    }

    if (scrapeError) {
      throw scrapeError;
    }

    if (!scrapedData) {
      throw new Error('Scraping completed but no data was collected');
    }

    return scrapedData;
  }

  async close(): Promise<void> {
    this.logger.debug('CrawleeScraperAdapter close called (no-op, crawlers are per-request)');
  }
}
