/**
 * 项目 Markdown 导出用例
 * 
 * 功能：
 * - 导出单个项目的 Markdown 内容到文件
 * - 批量导出多个项目
 * - 导出所有项目
 * 
 * 特性：
 * - 支持指定文件路径或目录路径
 * - 自动生成文件名（基于 GitHub URL）
 * - 自动处理文件名冲突
 * - 生成包含元数据的 Frontmatter
 */

import type { ProjectRepository } from '../ports/RepositoryPort.js';
import type { Logger } from '../../infra/logging/logger.js';
import { writeFile, mkdir } from 'fs/promises';
import { existsSync, statSync } from 'fs';
import { dirname, join, extname } from 'path';

/**
 * 导出结果接口
 */
export interface ExportResult {
  projectId: string;      // 项目 ID
  githubUrl: string;      // GitHub URL
  outputPath: string;     // 输出文件路径
  success: boolean;       // 是否成功
  error?: string;         // 错误信息（如果失败）
}

export class ExportProjectMarkdown {
  constructor(
    private projectRepo: ProjectRepository,
    private logger: Logger
  ) {}

  /**
   * 导出单个项目
   * 
   * @param projectIdOrUrl - 项目 ID 或 GitHub URL
   * @param outputPath - 输出路径（可选）
   *                     - 如果是目录：自动生成文件名
   *                     - 如果是文件：直接使用
   *                     - 如果为空：当前目录 + 自动文件名
   * @returns 最终的输出文件路径
   */
  async exportSingle(
    projectIdOrUrl: string,
    outputPath?: string
  ): Promise<string> {
    this.logger.info('Exporting project', { projectIdOrUrl, outputPath });

    const project = await this.getProject(projectIdOrUrl);

    let finalOutputPath: string;
    
    if (outputPath) {
      const isDirectory = this.isDirectoryPath(outputPath);
      
      if (isDirectory) {
        await this.ensureDirectoryExists(join(outputPath, 'dummy.txt'));
        const fileName = this.generateDefaultFileName(project.githubUrl);
        finalOutputPath = this.resolveFilePath(join(outputPath, fileName));
      } else {
        finalOutputPath = outputPath;
      }
    } else {
      finalOutputPath = this.generateDefaultFileName(project.githubUrl);
    }
    
    await this.ensureDirectoryExists(finalOutputPath);

    const content = this.generateMarkdownWithFrontmatter(project);
    
    await writeFile(finalOutputPath, content, 'utf-8');

    this.logger.info('Project exported successfully', {
      projectId: project.id,
      outputPath: finalOutputPath,
    });

    return finalOutputPath;
  }

  /**
   * 批量导出多个项目
   * 
   * @param projectIds - 项目 ID 或 URL 列表
   * @param outputDir - 输出目录
   * @returns 导出结果列表
   */
  async exportBatch(
    projectIds: string[],
    outputDir: string
  ): Promise<ExportResult[]> {
    this.logger.info('Batch exporting projects', {
      count: projectIds.length,
      outputDir,
    });

    await this.ensureDirectoryExists(join(outputDir, 'dummy.txt'));

    const results: ExportResult[] = [];

    for (const projectId of projectIds) {
      try {
        const project = await this.getProject(projectId);
        const fileName = this.generateDefaultFileName(project.githubUrl);
        const outputPath = this.resolveFilePath(join(outputDir, fileName));

        const content = this.generateMarkdownWithFrontmatter(project);
        await writeFile(outputPath, content, 'utf-8');

        results.push({
          projectId: project.id,
          githubUrl: project.githubUrl,
          outputPath,
          success: true,
        });

        this.logger.info('Project exported', {
          projectId: project.id,
          outputPath,
        });
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        results.push({
          projectId,
          githubUrl: projectId,
          outputPath: '',
          success: false,
          error: errorMessage,
        });

        this.logger.error('Failed to export project', error as Error, {
          projectId,
        });
      }
    }

    this.logger.info('Batch export completed', {
      total: results.length,
      succeeded: results.filter(r => r.success).length,
      failed: results.filter(r => !r.success).length,
    });

    return results;
  }

  /**
   * 导出所有项目
   * 
   * @param outputDir - 输出目录
   * @returns 导出结果列表
   */
  async exportAll(outputDir: string): Promise<ExportResult[]> {
    this.logger.info('Exporting all projects', { outputDir });

    const projects = await this.projectRepo.list({});
    const projectIds = projects.map(p => p.id);

    return this.exportBatch(projectIds, outputDir);
  }

  /**
   * 获取项目（支持 ID 或 URL）
   */
  private async getProject(projectIdOrUrl: string) {
    let project;

    if (projectIdOrUrl.startsWith('http')) {
      project = await this.projectRepo.findByGithubUrl(projectIdOrUrl);
    } else {
      project = await this.projectRepo.findById(projectIdOrUrl);
    }

    if (!project) {
      throw new Error(`Project not found: ${projectIdOrUrl}`);
    }

    return project;
  }

  /**
   * 生成默认文件名
   * 格式：owner-repo.md
   * 例如：facebook-react.md
   */
  private generateDefaultFileName(githubUrl: string): string {
    const match = githubUrl.match(/github\.com\/([^\/]+)\/([^\/]+)/);
    if (match) {
      return `${match[1]}-${match[2]}.md`;
    }
    return 'project.md';
  }

  /**
   * 生成带 Frontmatter 的 Markdown 内容
   * 
   * Frontmatter 包含：
   * - title: 项目标题
   * - github_url: GitHub URL
   * - zread_url: Zread URL
   * - scraped_at: 抓取时间
   * - updated_at: 更新时间
   */
  private generateMarkdownWithFrontmatter(project: any): string {
    const frontmatter = `---
title: ${project.title || 'Untitled Project'}
github_url: ${project.githubUrl}
zread_url: ${project.zreadUrl}
scraped_at: ${project.scrapedAt.toISOString()}
updated_at: ${project.updatedAt.toISOString()}
---

`;

    return frontmatter + project.markdown;
  }

  /**
   * 确保目录存在（递归创建）
   */
  private async ensureDirectoryExists(filePath: string): Promise<void> {
    const dir = dirname(filePath);
    if (!existsSync(dir)) {
      await mkdir(dir, { recursive: true });
    }
  }

  /**
   * 解决文件路径冲突
   * 如果文件已存在，自动添加 _1, _2, _3 等后缀
   * 
   * 例如：
   * - project.md 存在 → project_1.md
   * - project_1.md 存在 → project_2.md
   */
  private resolveFilePath(basePath: string): string {
    if (!existsSync(basePath)) {
      return basePath;
    }

    let counter = 1;
    const ext = extname(basePath);
    const base = basePath.slice(0, -ext.length);

    while (existsSync(`${base}_${counter}${ext}`)) {
      counter++;
    }

    return `${base}_${counter}${ext}`;
  }

  /**
   * 判断路径是否为目录
   * 
   * 判断规则：
   * 1. 以 / 或 \ 结尾 → 目录
   * 2. 路径已存在且是目录 → 目录
   * 3. 没有扩展名 → 目录
   * 4. 有扩展名 → 文件
   */
  private isDirectoryPath(outputPath: string): boolean {
    if (outputPath.endsWith('/') || outputPath.endsWith('\\')) {
      return true;
    }
    
    if (existsSync(outputPath)) {
      return statSync(outputPath).isDirectory();
    }
    
    const ext = extname(outputPath);
    if (ext === '' || ext === '.') {
      return true;
    }
    
    return false;
  }
}
