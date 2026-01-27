/**
 * index.ts
 * 
 * ZRead-GitMiner SDK - 对外提供的统一 API 接口
 * 
 * 主要职责：
 * - 封装所有业务功能为简单易用的 API
 * - 管理依赖注入容器的生命周期
 * - 提供类型安全的接口定义
 * - 隐藏内部实现细节
 * 
 * 功能模块：
 * - 项目抓取：单个/批量抓取 GitHub 项目
 * - 任务管理：查询/取消任务状态
 * - 项目查询：按 ID/URL 查询，列表查询
 * - 项目删除：删除指定项目
 * - 向量搜索：语义相似度搜索
 * - RAG 准备：生成向量嵌入和索引
 * - Markdown 导出：单个/批量/全部导出
 * - Worker 管理：启动/停止后台任务处理器
 * 
 * 使用示例：
 * ```typescript
 * const sdk = createSDK();
 * try {
 *   const projectId = await sdk.ingestProject('https://github.com/facebook/react');
 *   const project = await sdk.getProject(projectId);
 *   await sdk.exportProject(projectId, './output.md');
 * } finally {
 *   await sdk.close();
 * }
 * ```
 */

import { createContainer, closeContainer } from '../../composition/container.js';
import type { Container } from '../../composition/container.js';
import type { ProjectOverview } from '../../core/entities/ProjectOverview.js';
import type { JobStatus } from '../../core/entities/ScrapingJob.js';
import type { ListOptions } from '../../core/ports/RepositoryPort.js';
import type { QueueStats, FailedJobInfo } from '../../core/ports/QueuePort.js';
import type { VectorSearchResult } from '../../core/ports/VectorIndexPort.js';
import type { ExportResult } from '../../core/usecases/ExportProjectMarkdown.js';

/**
 * ZRead-GitMiner SDK 类
 * 
 * 提供所有业务功能的统一访问接口
 */
export class ZReadGitMinerSDK {
  private container: Container;

  /**
   * 构造函数 - 初始化依赖注入容器
   */
  constructor() {
    this.container = createContainer();
  }

  /**
   * 抓取单个 GitHub 项目
   * 
   * @param githubUrl - GitHub 项目 URL
   * @returns 项目 ID
   * 
   * @example
   * const projectId = await sdk.ingestProject('https://github.com/facebook/react');
   */
  async ingestProject(githubUrl: string): Promise<string> {
    return await this.container.ingestUseCase.execute(githubUrl);
  }

  /**
   * 批量抓取 GitHub 项目
   * 
   * @param githubUrls - GitHub 项目 URL 数组
   * @returns 任务 ID 数组
   * 
   * @example
   * const jobIds = await sdk.ingestBatch([
   *   'https://github.com/facebook/react',
   *   'https://github.com/vuejs/vue'
   * ]);
   */
  async ingestBatch(githubUrls: string[]): Promise<string[]> {
    return await this.container.queue.addBatch(githubUrls);
  }

  /**
   * 查询任务状态
   * 
   * @param jobId - 任务 ID
   * @returns 任务状态
   */
  async getJobStatus(jobId: string): Promise<JobStatus> {
    return await this.container.queue.getJobStatus(jobId);
  }

  /**
   * 取消任务
   * 
   * @param jobId - 任务 ID
   */
  async cancelJob(jobId: string): Promise<void> {
    return await this.container.queue.cancelJob(jobId);
  }

  /**
   * 获取队列统计信息
   * 
   * @returns 队列统计数据
   * 
   * @example
   * const stats = await sdk.getQueueStats();
   * console.log(`Total jobs: ${stats.total}`);
   * console.log(`Success rate: ${stats.successRate}%`);
   */
  async getQueueStats(): Promise<QueueStats> {
    return await this.container.queue.getQueueStats();
  }

  /**
   * 获取所有失败的任务
   * 
   * @returns 失败任务列表
   * 
   * @example
   * const failedJobs = await sdk.getFailedJobs();
   * console.log(`Found ${failedJobs.length} failed jobs`);
   */
  async getFailedJobs(): Promise<FailedJobInfo[]> {
    return await this.container.queue.getFailedJobs();
  }

  /**
   * 重试所有失败的任务
   * 
   * @returns 重试的任务数量
   * 
   * @example
   * const retriedCount = await sdk.retryFailedJobs();
   * console.log(`Retried ${retriedCount} jobs`);
   */
  async retryFailedJobs(): Promise<number> {
    return await this.container.queue.retryFailedJobs();
  }

  /**
   * 清除所有任务
   * 
   * @returns 清除的任务数量
   * 
   * @example
   * const clearedCount = await sdk.clearAllJobs();
   * console.log(`Cleared ${clearedCount} jobs`);
   */
  async clearAllJobs(): Promise<number> {
    return await this.container.queue.clearAllJobs();
  }

  /**
   * 根据 ID 获取项目
   * 
   * @param projectId - 项目 ID
   * @returns 项目对象，不存在时返回 null
   */
  async getProject(projectId: string): Promise<ProjectOverview | null> {
    return await this.container.projectRepository.findById(projectId);
  }

  /**
   * 根据 GitHub URL 获取项目
   * 
   * @param githubUrl - GitHub 项目 URL
   * @returns 项目对象，不存在时返回 null
   */
  async getProjectByUrl(githubUrl: string): Promise<ProjectOverview | null> {
    return await this.container.projectRepository.findByGithubUrl(githubUrl);
  }

  /**
   * 根据 ID 或 URL 获取项目的 summary
   * 
   * @param idOrUrl - 项目 ID 或 GitHub URL
   * @returns summary 字符串，不存在时返回 null
   * 
   * @example
   * const summary = await sdk.getProjectSummary('https://github.com/facebook/react');
   */
  async getProjectSummary(idOrUrl: string): Promise<string | null> {
    const project = idOrUrl.startsWith('http')
      ? await this.container.projectRepository.findByGithubUrl(idOrUrl)
      : await this.container.projectRepository.findById(idOrUrl);
    
    return project?.summary || null;
  }

  /**
   * 列出所有项目
   * 
   * @param options - 查询选项（分页、排序等）
   * @returns 项目列表
   * 
   * @example
   * const projects = await sdk.listProjects({ limit: 10, offset: 0 });
   */
  async listProjects(options: ListOptions = {}): Promise<ProjectOverview[]> {
    return await this.container.projectRepository.list(options);
  }

  /**
   * 获取项目总数
   * 
   * @returns 项目总数
   * 
   * @example
   * const count = await sdk.countProjects();
   * console.log(`Total projects: ${count}`);
   */
  async countProjects(): Promise<number> {
    return await this.container.projectRepository.count();
  }

  /**
   * 删除项目
   * 
   * @param projectId - 项目 ID
   */
  async deleteProject(projectId: string): Promise<void> {
    return await this.container.projectRepository.delete(projectId);
  }

  /**
   * 向量相似度搜索
   * 
   * @param embedding - 查询向量
   * @param limit - 返回结果数量限制
   * @returns 相似度搜索结果
   */
  async searchSimilar(
    embedding: Float32Array,
    limit: number = 10
  ): Promise<VectorSearchResult[]> {
    return await this.container.vectorIndex.search(embedding, limit);
  }

  /**
   * 为单个项目准备 RAG 数据
   * 
   * @param projectId - 项目 ID
   */
  async prepareRagArtifacts(projectId: string): Promise<void> {
    return await this.container.prepareRagUseCase.execute(projectId);
  }

  /**
   * 为所有项目准备 RAG 数据
   */
  async prepareAllRagArtifacts(): Promise<void> {
    return await this.container.prepareRagUseCase.executeForAll();
  }

  /**
   * 导出单个项目的 Markdown
   * 
   * @param projectIdOrUrl - 项目 ID 或 GitHub URL
   * @param outputPath - 输出文件路径（可选）
   * @returns 实际输出路径
   * 
   * @example
   * const path = await sdk.exportProject('project-id', './output.md');
   */
  async exportProject(
    projectIdOrUrl: string,
    outputPath?: string
  ): Promise<string> {
    return await this.container.exportUseCase.exportSingle(projectIdOrUrl, outputPath);
  }

  /**
   * 批量导出项目 Markdown
   * 
   * @param projectIds - 项目 ID 数组
   * @param outputDir - 输出目录
   * @returns 导出结果数组
   */
  async exportProjects(
    projectIds: string[],
    outputDir: string
  ): Promise<ExportResult[]> {
    return await this.container.exportUseCase.exportBatch(projectIds, outputDir);
  }

  /**
   * 导出所有项目的 Markdown
   * 
   * @param outputDir - 输出目录
   * @returns 导出结果数组
   */
  async exportAllProjects(outputDir: string): Promise<ExportResult[]> {
    return await this.container.exportUseCase.exportAll(outputDir);
  }

  /**
   * 启动后台任务处理器
   */
  async startWorker(): Promise<void> {
    await this.container.worker.start();
  }

  /**
   * 停止后台任务处理器
   */
  async stopWorker(): Promise<void> {
    await this.container.worker.stop();
  }

  /**
   * 关闭 SDK 并清理资源
   * 
   * 必须在使用完毕后调用，以释放数据库连接、队列连接等资源
   */
  async close(): Promise<void> {
    await closeContainer(this.container);
  }
}

/**
 * 创建 SDK 实例
 * 
 * @returns SDK 实例
 * 
 * @example
 * const sdk = createSDK();
 * try {
 *   // 使用 SDK...
 * } finally {
 *   await sdk.close();
 * }
 */
export function createSDK(): ZReadGitMinerSDK {
  return new ZReadGitMinerSDK();
}
