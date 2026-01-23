/**
 * GitHubApiAdapter.ts
 * 
 * GitHub API 爬虫适配器 - 实现 ScraperPort 接口
 * 
 * 主要职责：
 * - 通过 GitHub REST API 获取项目信息
 * - 获取 README 内容
 * - 构建标准化的 HTML 输出
 * - 处理 API 速率限制
 * 
 * 技术细节：
 * - 直接调用 GitHub API，无需浏览器
 * - 支持 GitHub Token 认证（提高速率限制）
 * - 自动解码 Base64 编码的 README
 * - 生成与 zread.ai 兼容的 HTML 结构
 */

import type { ScraperPort, ScrapedData } from '../../../core/ports/ScraperPort.js';
import type { Logger } from '../../logging/logger.js';
import type { Config } from '../../../config/index.js';

/**
 * GitHub 仓库响应接口
 */
interface GitHubRepoResponse {
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  topics: string[];
  license: { spdx_id: string } | null;
}

/**
 * GitHub README 响应接口
 */
interface GitHubReadmeResponse {
  content: string;
  encoding: string;
}

/**
 * GitHub API 适配器实现
 */
export class GitHubApiAdapter implements ScraperPort {
  private readonly apiBase = 'https://api.github.com';
  private readonly token: string | undefined;

  constructor(
    private config: Config,
    private logger: Logger
  ) {
    this.token = process.env.GITHUB_TOKEN || undefined;
    if (!this.token) {
      this.logger.warn('GITHUB_TOKEN not set, API rate limits will be restricted');
    }
  }

  async scrape(githubUrl: string): Promise<ScrapedData> {
    const { owner, repo } = this.parseGitHubUrl(githubUrl);
    
    this.logger.info('Scraping via GitHub API', { owner, repo });

    const [repoData, readmeData] = await Promise.all([
      this.fetchRepoData(owner, repo),
      this.fetchReadme(owner, repo),
    ]);

    const rawHtml = this.buildHtmlFromData(repoData, readmeData);
    const title = `${owner}&${repo}`;

    const summary = this.extractFirstParagraph(readmeData);

    const metadata: Record<string, any> = {
      stars: repoData.stargazers_count,
      forks: repoData.forks_count,
      topics: repoData.topics,
    };

    if (repoData.language) {
      metadata.language = repoData.language;
    }

    if (repoData.license) {
      metadata.license = repoData.license.spdx_id;
    }

    return {
      title,
      description: repoData.description || '',
      summary,
      rawHtml,
      contentHtml: rawHtml,
      metadata,
    };
  }

  private parseGitHubUrl(url: string): { owner: string; repo: string } {
    const match = url.match(/github\.com\/([^\/]+)\/([^\/]+)/);
    if (!match || !match[1] || !match[2]) {
      throw new Error(`Invalid GitHub URL: ${url}`);
    }
    return { owner: match[1], repo: match[2].replace(/\.git$/, '') };
  }

  private async fetchRepoData(owner: string, repo: string): Promise<GitHubRepoResponse> {
    const url = `${this.apiBase}/repos/${owner}/${repo}`;
    
    try {
      const response = await fetch(url, {
        headers: this.getHeaders(),
      });

      if (!response.ok) {
        throw new Error(`GitHub API error: ${response.status} ${response.statusText}`);
      }

      return await response.json();
    } catch (error: any) {
      this.logger.error('Failed to fetch repo data', error, { owner, repo });
      throw new Error(`Failed to fetch repository data: ${error.message}`);
    }
  }

  private async fetchReadme(owner: string, repo: string): Promise<string> {
    const url = `${this.apiBase}/repos/${owner}/${repo}/readme`;
    
    try {
      const response = await fetch(url, {
        headers: this.getHeaders(),
      });

      if (!response.ok) {
        this.logger.warn('README not found', { owner, repo });
        return '';
      }

      const data: GitHubReadmeResponse = await response.json();
      
      if (data.encoding === 'base64') {
        return Buffer.from(data.content, 'base64').toString('utf-8');
      }
      
      return data.content;
    } catch (error: any) {
      this.logger.warn('Failed to fetch README', { error: error.message, owner, repo });
      return '';
    }
  }

  private buildHtmlFromData(repo: GitHubRepoResponse, readme: string): string {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta property="og:title" content="${this.escapeHtml(repo.full_name)}" />
  <meta property="og:description" content="${this.escapeHtml(repo.description || '')}" />
</head>
<body>
  <h1>${this.escapeHtml(repo.name)}</h1>
  <p>${this.escapeHtml(repo.description || '')}</p>
  <div class="metadata">
    <span class="stars">${repo.stargazers_count}</span>
    <span class="forks">${repo.forks_count}</span>
    <span class="language">${this.escapeHtml(repo.language || '')}</span>
    ${repo.topics.map(t => `<span class="topic">${this.escapeHtml(t)}</span>`).join('')}
    ${repo.license ? `<span class="license">${this.escapeHtml(repo.license.spdx_id)}</span>` : ''}
  </div>
  <div class="readme">
    <pre>${this.escapeHtml(readme)}</pre>
  </div>
</body>
</html>
    `.trim();
  }

  private escapeHtml(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  private extractFirstParagraph(readme: string): string {
    if (!readme) return '';
    
    const lines = readme.split('\n');
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#') && !trimmed.startsWith('!')) {
        return trimmed;
      }
    }
    
    return '';
  }

  private getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Accept': 'application/vnd.github.v3+json',
      'User-Agent': this.config.scraper.userAgent,
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    return headers;
  }

  async close(): Promise<void> {
    this.logger.debug('GitHub API adapter closed');
  }
}
