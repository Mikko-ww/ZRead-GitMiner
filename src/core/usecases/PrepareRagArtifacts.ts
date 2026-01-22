/**
 * PrepareRagArtifacts.ts
 * 
 * RAG 数据准备用例 - 将项目 Markdown 内容处理为适合 RAG（检索增强生成）的格式
 * 
 * 主要功能：
 * - 从数据库加载项目 Markdown 内容
 * - 将长文本分块为适合向量嵌入的小片段
 * - 为每个文本块生成向量嵌入（当前禁用）
 * - 将向量索引存储到向量数据库（当前禁用）
 * - 支持单个项目或批量处理所有项目
 * 
 * 当前状态：
 * - ✅ 文本分块功能正常工作
 * - ⏸️ 向量嵌入生成功能被禁用（需要实现 embedding 生成器）
 * - ⏸️ 向量索引功能被禁用（等待嵌入生成器实现）
 * 
 * 设计说明：
 * - 文本分块使用滑动窗口算法，支持重叠以保持上下文连续性
 * - 向量索引适配器已注入但未使用（参数前缀 _ 表示占位）
 * - 为未来的向量搜索功能预留接口
 */

import type { ProjectRepository } from '../ports/RepositoryPort.js';
import type { ChunkerPort } from '../ports/ChunkerPort.js';
import type { VectorIndexPort } from '../ports/VectorIndexPort.js';
import type { EmbeddingPort } from '../ports/EmbeddingPort.js';
import type { Logger } from '../../infra/logging/logger.js';

/**
 * RAG 数据准备用例类
 * 
 * 负责将项目内容转换为 RAG 系统可用的格式
 */
export class PrepareRagArtifacts {
  /**
   * 构造函数 - 通过依赖注入初始化所需的适配器
   * 
   * @param projectRepo - 项目仓储（用于读取项目数据）
   * @param chunker - 文本分块器（将长文本切分为小块）
   * @param embedder - 向量嵌入生成器（实现 EmbeddingPort 接口）
   * @param vectorIndex - 向量索引适配器（实现 VectorIndexPort 接口）
   * @param logger - 日志记录器
   */
  constructor(
    private projectRepo: ProjectRepository,
    private chunker: ChunkerPort,
    private embedder: EmbeddingPort,
    private vectorIndex: VectorIndexPort,
    private logger: Logger
  ) {}

  /**
   * 为单个项目准备 RAG 数据
   * 
   * 处理流程：
   * 1. 从数据库加载项目数据
   * 2. 验证项目是否存在
   * 3. 对 Markdown 内容进行分块
   * 4. （未来）生成向量嵌入
   * 5. （未来）存储到向量索引
   * 
   * @param projectId - 项目唯一标识符
   * @throws {Error} 当项目不存在时抛出错误
   * 
   * @example
   * await prepareRagUseCase.execute('a1b2c3d4e5f6...');
   */
  async execute(projectId: string): Promise<void> {
    this.logger.info('Preparing RAG artifacts', { projectId });

    // 步骤 1: 从数据库加载项目
    const project = await this.projectRepo.findById(projectId);
    if (!project) {
      throw new Error(`Project not found: ${projectId}`);
    }

    // 步骤 2: 对 Markdown 内容进行分块
    const chunks = await this.chunker.chunk(project.markdown, projectId);

    // 步骤 3: 生成向量嵌入并索引
    const chunksWithEmbeddings = await this.embedder.generateEmbeddings(chunks);
    await this.vectorIndex.indexChunks(chunksWithEmbeddings);

    this.logger.info('RAG artifacts prepared', {
      projectId,
      chunkCount: chunks.length,
      embeddingDimensions: chunksWithEmbeddings[0]?.embedding?.length || 0,
    });
  }

  /**
   * 为所有项目准备 RAG 数据
   * 
   * 批量处理流程：
   * 1. 从数据库获取所有项目列表
   * 2. 遍历每个项目并调用 execute() 方法
   * 3. 捕获并记录单个项目的处理错误（不中断整体流程）
   * 4. 记录处理完成的项目总数
   * 
   * 错误处理：
   * - 单个项目失败不会影响其他项目的处理
   * - 所有错误都会被记录到日志中
   * 
   * @example
   * await prepareRagUseCase.executeForAll();
   * // 处理所有已抓取的项目
   */
  async executeForAll(): Promise<void> {
    this.logger.info('Preparing RAG artifacts for all projects');

    // 获取所有项目
    const projects = await this.projectRepo.list({});

    // 逐个处理项目
    for (const project of projects) {
      try {
        await this.execute(project.id);
      } catch (error) {
        // 记录错误但继续处理其他项目
        this.logger.error('Failed to prepare RAG artifacts', error as Error, {
          projectId: project.id,
        });
      }
    }

    this.logger.info('RAG artifacts preparation completed', {
      totalProjects: projects.length,
    });
  }
}
