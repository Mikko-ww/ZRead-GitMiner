/**
 * ProjectRepositoryImpl.ts
 * 
 * 项目仓储实现 - 实现 ProjectRepository 接口
 * 
 * 主要职责：
 * - 保存项目到数据库
 * - 按 ID、URL、校验和查询项目
 * - 列出项目（支持分页和排序）
 * - 删除项目
 * - 处理唯一约束冲突
 * 
 * 设计说明：
 * - 使用 Drizzle ORM 进行数据访问
 * - 自动处理重复条目错误
 * - 支持灵活的查询选项
 */

import { eq, desc, asc } from 'drizzle-orm';
import type { BetterSQLite3Database } from 'drizzle-orm/better-sqlite3';
import type { ProjectRepository, ListOptions } from '../../../core/ports/RepositoryPort.js';
import type { ProjectOverview } from '../../../core/entities/ProjectOverview.js';
import { projects } from '../sqlite/schema.js';
import { DuplicateEntryError } from '../../../core/errors/PersistenceError.js';
import type { Logger } from '../../logging/logger.js';

/**
 * 项目仓储实现
 */
export class ProjectRepositoryImpl implements ProjectRepository {
  constructor(
    private db: BetterSQLite3Database,
    private logger: Logger
  ) {}

  /**
   * 保存项目
   * 
   * @param project - 项目实体
   * @throws {DuplicateEntryError} 当 GitHub URL 或校验和重复时
   */
  async save(project: ProjectOverview): Promise<void> {
    try {
      this.db.insert(projects).values({
        id: project.id,
        githubUrl: project.githubUrl,
        zreadUrl: project.zreadUrl,
        title: project.title,
        description: project.description,
        summary: project.summary,
        rawHtml: project.rawHtml,
        markdown: project.markdown,
        contentChecksum: project.contentChecksum,
        metadata: project.metadata,
        scrapedAt: project.scrapedAt,
        updatedAt: project.updatedAt,
      }).run();
      
      this.logger.info('Project saved', { projectId: project.id, githubUrl: project.githubUrl });
    } catch (error: any) {
      if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
        throw new DuplicateEntryError('project', project.githubUrl);
      }
      throw error;
    }
  }

  async findById(id: string): Promise<ProjectOverview | null> {
    const result = this.db.select().from(projects).where(eq(projects.id, id)).limit(1).all();
    return result[0] ? this.mapToEntity(result[0]) : null;
  }

  async findByGithubUrl(url: string): Promise<ProjectOverview | null> {
    const result = this.db.select().from(projects).where(eq(projects.githubUrl, url)).limit(1).all();
    return result[0] ? this.mapToEntity(result[0]) : null;
  }

  async findByChecksum(checksum: string): Promise<ProjectOverview | null> {
    const result = this.db.select().from(projects).where(eq(projects.contentChecksum, checksum)).limit(1).all();
    return result[0] ? this.mapToEntity(result[0]) : null;
  }

  async list(options: ListOptions = {}): Promise<ProjectOverview[]> {
    const { limit = 50, offset = 0, orderBy = 'scrapedAt', order = 'desc' } = options;
    
    const orderColumn = orderBy === 'scrapedAt' ? projects.scrapedAt : projects.updatedAt;
    const orderFn = order === 'desc' ? desc : asc;
    
    const results = this.db
      .select()
      .from(projects)
      .orderBy(orderFn(orderColumn))
      .limit(limit)
      .offset(offset)
      .all();
    
    return results.map(r => this.mapToEntity(r));
  }

  async delete(id: string): Promise<void> {
    this.db.delete(projects).where(eq(projects.id, id)).run();
    this.logger.info('Project deleted', { projectId: id });
  }

  async count(): Promise<number> {
    const result = this.db.select({ count: projects.id }).from(projects).all();
    return result.length;
  }

  private mapToEntity(row: any): ProjectOverview {
    return {
      id: row.id,
      githubUrl: row.githubUrl,
      zreadUrl: row.zreadUrl,
      title: row.title,
      description: row.description,
      summary: row.summary,
      rawHtml: row.rawHtml,
      markdown: row.markdown,
      contentChecksum: row.contentChecksum,
      metadata: row.metadata,
      scrapedAt: typeof row.scrapedAt === 'number' ? new Date(row.scrapedAt * 1000) : row.scrapedAt,
      updatedAt: typeof row.updatedAt === 'number' ? new Date(row.updatedAt * 1000) : row.updatedAt,
    };
  }
}
