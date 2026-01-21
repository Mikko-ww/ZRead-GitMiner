import type { ProjectRepository } from '../ports/RepositoryPort.js';
import type { Logger } from '../../infra/logging/logger.js';
import { writeFile, mkdir } from 'fs/promises';
import { existsSync, statSync } from 'fs';
import { dirname, join, extname } from 'path';

export interface ExportResult {
  projectId: string;
  githubUrl: string;
  outputPath: string;
  success: boolean;
  error?: string;
}

export class ExportProjectMarkdown {
  constructor(
    private projectRepo: ProjectRepository,
    private logger: Logger
  ) {}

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

  async exportAll(outputDir: string): Promise<ExportResult[]> {
    this.logger.info('Exporting all projects', { outputDir });

    const projects = await this.projectRepo.list({});
    const projectIds = projects.map(p => p.id);

    return this.exportBatch(projectIds, outputDir);
  }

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

  private generateDefaultFileName(githubUrl: string): string {
    const match = githubUrl.match(/github\.com\/([^\/]+)\/([^\/]+)/);
    if (match) {
      return `${match[1]}-${match[2]}.md`;
    }
    return 'project.md';
  }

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

  private async ensureDirectoryExists(filePath: string): Promise<void> {
    const dir = dirname(filePath);
    if (!existsSync(dir)) {
      await mkdir(dir, { recursive: true });
    }
  }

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
