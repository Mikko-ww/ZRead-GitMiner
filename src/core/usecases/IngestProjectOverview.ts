/**
 * IngestProjectOverview.ts
 * 
 * 项目抓取用例 - 负责从 zread.ai 抓取 GitHub 项目概览并存储到数据库
 * 
 * 主要功能：
 * - 验证和处理 GitHub URL
 * - 通过爬虫抓取项目数据
 * - 将 HTML 转换为标准化的 Markdown
 * - 生成项目唯一标识符（基于 URL 的 SHA-256 哈希）
 * - 计算内容校验和以检测变更
 * - 将项目数据持久化到数据库
 * - 对 Markdown 内容进行分块处理（为 RAG 准备）
 * 
 * 设计特点：
 * - 幂等性：相同 URL 生成相同的项目 ID
 * - 防重复：检查项目是否已存在
 * - 可追溯：记录抓取时间和内容校验和
 */

import type { ScraperPort } from '../ports/ScraperPort.js';
import type { MarkdownPort } from '../ports/MarkdownPort.js';
import type { ProjectRepository } from '../ports/RepositoryPort.js';
import type { ChunkerPort } from '../ports/ChunkerPort.js';
import type { VectorIndexPort } from '../ports/VectorIndexPort.js';
import type { EmbeddingPort } from '../ports/EmbeddingPort.js';
import type { ProjectOverview } from '../entities/ProjectOverview.js';
import type { Logger } from '../../infra/logging/logger.js';
import { createHash } from 'crypto';

/**
 * 项目抓取用例类
 * 
 * 协调多个适配器完成项目数据的抓取、转换和存储流程
 */
export class IngestProjectOverview {
  /**
   * 构造函数 - 通过依赖注入初始化所有需要的适配器
   * 
   * @param scraper - 网页抓取适配器（实现 IScraperPort 接口）
   * @param markdown - Markdown 转换适配器（实现 IMarkdownPort 接口）
   * @param projectRepo - 项目仓储（实现 IProjectRepository 接口）
   * @param chunker - 文本分块器（实现 IChunkerPort 接口）
   * @param embedder - 向量嵌入生成器（实现 EmbeddingPort 接口）
   * @param vectorIndex - 向量索引适配器（实现 VectorIndexPort 接口）
   * @param logger - 日志记录器
   */
  constructor(
    private scraper: ScraperPort,
    private markdown: MarkdownPort,
    private projectRepo: ProjectRepository,
    private chunker: ChunkerPort,
    private embedder: EmbeddingPort,
    private vectorIndex: VectorIndexPort,
    private logger: Logger
  ) {}

  /**
   * 执行项目抓取流程
   * 
   * 完整流程：
   * 1. 生成项目唯一 ID（基于 URL 的 SHA-256 哈希）
   * 2. 检查项目是否已存在（幂等性保证）
   * 3. 使用爬虫抓取项目页面数据
   * 4. 将 HTML 转换为标准化的 Markdown
   * 5. 计算内容校验和
   * 6. 构建项目实体对象
   * 7. 保存到数据库
   * 8. 对 Markdown 进行分块处理
   * 
   * @param githubUrl - GitHub 仓库 URL（例如：https://github.com/facebook/react）
   * @returns 项目唯一标识符（SHA-256 哈希值）
   * @throws {Error} 当抓取、转换或存储失败时抛出错误
   * 
   * @example
   * const projectId = await ingestUseCase.execute('https://github.com/facebook/react');
   * console.log(`项目已抓取，ID: ${projectId}`);
   */
  async execute(githubUrl: string): Promise<string> {
    // 生成项目唯一标识符
    const projectId = this.generateProjectId(githubUrl);
    
    this.logger.info('Starting project ingestion', { githubUrl, projectId });

    // 检查项目是否已存在（幂等性保证）
    const existing = await this.projectRepo.findById(projectId);
    if (existing) {
      this.logger.info('Project already exists', { projectId });
      return projectId;
    }

    // 步骤 1: 使用爬虫抓取项目页面数据
    const scrapedData = await this.scraper.scrape(githubUrl);

    const htmlToConvert = scrapedData.contentHtml || scrapedData.rawHtml;
    const standardizedMarkdown = await this.markdown.standardize(htmlToConvert);

    if (standardizedMarkdown.trim().length < 100) {
      this.logger.warn('Markdown content too short, skipping save', {
        projectId,
        markdownLength: standardizedMarkdown.length
      });
      throw new Error('Insufficient content: Markdown is too short to be meaningful');
    }

    // 步骤 3: 计算内容校验和（用于检测内容变更）
    const contentChecksum = createHash('sha256')
      .update(scrapedData.rawHtml)
      .digest('hex');

    // 步骤 4: 构建 zread.ai 的 URL
    const zreadUrl = `https://zread.ai${githubUrl.replace('https://github.com', '')}`;

    // 步骤 5: 构建项目实体对象
    const project: ProjectOverview = {
      id: projectId,
      githubUrl,
      zreadUrl,
      title: scrapedData.title,
      description: scrapedData.description,
      ...(scrapedData.summary && { summary: scrapedData.summary }),
      rawHtml: scrapedData.rawHtml,
      markdown: standardizedMarkdown,
      metadata: scrapedData.metadata,
      contentChecksum,
      scrapedAt: new Date(),
      updatedAt: new Date(),
    };

    // 步骤 6: 保存项目到数据库
    await this.projectRepo.save(project);

    this.logger.info('Project saved', { projectId });

    // 步骤 7: 对 Markdown 内容进行分块处理（为 RAG 准备）
    const chunks = await this.chunker.chunk(standardizedMarkdown, projectId);

    // 步骤 8: 生成向量嵌入并索引
    const chunksWithEmbeddings = await this.embedder.generateEmbeddings(chunks);
    await this.vectorIndex.indexChunks(chunksWithEmbeddings);
    
    this.logger.info('Project ingestion completed', {
      projectId,
      chunkCount: chunks.length,
      embeddingDimensions: chunksWithEmbeddings[0]?.embedding?.length || 0,
    });

    return projectId;
  }

  /**
   * 生成项目唯一标识符
   * 
   * 使用 SHA-256 哈希算法对 GitHub URL 进行哈希，确保：
   * - 相同的 URL 总是生成相同的 ID（幂等性）
   * - ID 是确定性的，便于重试和去重
   * - ID 长度固定，适合作为数据库主键
   * 
   * @param githubUrl - GitHub 仓库 URL
   * @returns 64 位十六进制字符串（SHA-256 哈希值）
   * 
   * @example
   * const id = this.generateProjectId('https://github.com/facebook/react');
   * // 返回: "a1b2c3d4e5f6..." (64 个字符)
   */
  private generateProjectId(githubUrl: string): string {
    return createHash('sha256').update(githubUrl).digest('hex');
  }
}
