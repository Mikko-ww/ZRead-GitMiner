/**
 * RepositoryPort.ts
 * 
 * 项目仓储接口 - 定义数据持久化契约
 * 
 * 主要职责：
 * - 定义项目数据的 CRUD 操作
 * - 支持多种查询方式（ID、URL、校验和）
 * - 提供分页和排序功能
 * 
 * 设计说明：
 * - 这是一个端口（Port），不包含具体实现
 * - 适配器（Adapter）负责实现此接口
 * - 核心业务逻辑只依赖此接口，不依赖具体实现
 */

import type { ProjectOverview } from '../entities/ProjectOverview.js';

/**
 * 项目仓储接口
 */
export interface ProjectRepository {
  /** 保存项目（新增或更新） */
  save(project: ProjectOverview): Promise<void>;
  
  /** 根据 ID 查找项目 */
  findById(id: string): Promise<ProjectOverview | null>;
  
  /** 根据 GitHub URL 查找项目 */
  findByGithubUrl(url: string): Promise<ProjectOverview | null>;
  
  /** 根据内容校验和查找项目 */
  findByChecksum(checksum: string): Promise<ProjectOverview | null>;
  
  /** 列出项目（支持分页和排序） */
  list(options: ListOptions): Promise<ProjectOverview[]>;
  
  /** 删除项目 */
  delete(id: string): Promise<void>;
  
  /** 获取项目总数 */
  count(): Promise<number>;
}

/**
 * 列表查询选项
 */
export interface ListOptions {
  /** 返回数量限制 */
  limit?: number;
  
  /** 偏移量（用于分页） */
  offset?: number;
  
  /** 排序字段 */
  orderBy?: 'scrapedAt' | 'updatedAt';
  
  /** 排序方向 */
  order?: 'asc' | 'desc';
}
