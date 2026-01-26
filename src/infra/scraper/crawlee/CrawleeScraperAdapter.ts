/**
 * CrawleeScraperAdapter.ts
 * 
 * Crawlee 爬虫适配器 - 实现 ScraperPort 接口
 * 
 * 主要职责：
 * - 使用 Playwright 爬取 zread.ai 页面
 * - 支持多语言内容抓取（中文/英文）
 * - 处理动态内容加载
 * - 错误处理和重试
 * 
 * 技术细节：
 * - 使用 Crawlee + Playwright 进行动态页面爬取
 * - 懒加载策略：只在首次使用时初始化爬虫
 * - 支持配置浏览器语言和 HTTP 头
 * - 自动处理超时和速率限制错误
 */

import { PlaywrightCrawler, log} from 'crawlee';
import type { ScraperPort, ScrapedData } from '../../../core/ports/ScraperPort.js';
import { buildZreadUrl } from '../../../platforms/zread/selectors.js';
import { parseZreadHtml } from '../../../platforms/zread/parser.js';
import { PageTimeoutError, RateLimitError } from '../../../core/errors/ScraperError.js';
import type { Logger } from '../../logging/logger.js';
import type { Config } from '../../../config/index.js';

/**
 * Crawlee 爬虫适配器实现
 */
export class CrawleeScraperAdapter implements ScraperPort {
  private crawler: PlaywrightCrawler | null = null;
  private isInitialized = false;
  private scrapedData: ScrapedData | null = null;
  private scrapeError: Error | null = null;
  private currentGithubUrl: string | null = null;

  constructor(
    private config: Config,
    private logger: Logger
  ) {
    this.logger.debug('CrawleeScraperAdapter created (crawler will be initialized on first use)');
  }

  private initializeCrawler(): void {
    if (this.isInitialized) {
      return;
    }

    const language = this.config.scraper.language;
    const locale = language === 'zh' ? 'zh-CN' : 'en-US';
    const acceptLanguage = language === 'zh' 
      ? 'zh-CN,zh;q=0.9,en;q=0.8' 
      : 'en-US,en;q=0.9';

    this.logger.info('Initializing crawler', { language, locale });
    log.setLevel(log.LEVELS.WARNING);
    this.crawler = new PlaywrightCrawler({
      launchContext: {
        launchOptions: {
          headless: this.config.scraper.headless,
          locale,
        },
      },
      preNavigationHooks: [
        async ({ page }) => {
          await page.setExtraHTTPHeaders({
            'Accept-Language': acceptLanguage,
            'User-Agent': this.config.scraper.userAgent,
          });
        },
      ],
      requestHandlerTimeoutSecs: this.config.scraper.timeout / 1000,
      maxRequestRetries: this.config.scraper.maxRetries,
      requestHandler: async ({ page, request }) => {
        try {
          const childLogger = this.logger.child({ url: request.url, language });
          
          // Wait for domcontentloaded first (faster than networkidle)
          await page.waitForLoadState('domcontentloaded', { 
            timeout: this.config.scraper.timeout 
          });
          
          // Then wait a bit for dynamic content to load
          await page.waitForTimeout(2000);

          const html = await page.content();
          this.scrapedData = parseZreadHtml(html, this.currentGithubUrl || undefined);

          childLogger.info('Scrape successful', { 
            titleLength: this.scrapedData.title.length,
            htmlSize: html.length,
            language
          });
        } catch (err: any) {
          this.scrapeError = err;
          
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
        this.scrapeError = error;
      },
    });

    this.isInitialized = true;
    this.logger.info('Crawler initialized successfully');
  }

  async scrape(githubUrl: string): Promise<ScrapedData> {
    this.initializeCrawler();
    
    const zreadUrl = buildZreadUrl(githubUrl);
    const language = this.config.scraper.language;
    
    this.logger.info('Starting scrape', { githubUrl, zreadUrl, language });

    this.scrapedData = null;
    this.scrapeError = null;
    this.currentGithubUrl = githubUrl;

    await this.crawler!.run([zreadUrl]);

    if (this.scrapeError) {
      throw this.scrapeError;
    }

    if (!this.scrapedData) {
      throw new Error('Scraping completed but no data was collected');
    }

    return this.scrapedData;
  }

  async close(): Promise<void> {
    if (!this.isInitialized || !this.crawler) {
      this.logger.debug('Crawler was never initialized, skipping teardown');
      return;
    }

    try {
      await this.crawler.teardown();
      this.logger.info('Crawler closed successfully');
    } catch (error: any) {
      this.logger.error('Crawler teardown failed', error);
      throw error;
    }
  }
}
