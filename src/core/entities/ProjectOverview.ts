/**
 * ProjectOverview.ts
 * 
 * 项目概览实体 - 核心领域模型
 * 
 * 主要职责：
 * - 表示从 GitHub/zread.ai 抓取的项目信息
 * - 存储原始 HTML 和标准化的 Markdown
 * - 维护项目元数据（星标、语言等）
 * - 通过内容校验和支持幂等性
 * 
 * 设计说明：
 * - id 使用确定性算法生成（SHA-256 of githubUrl）
 * - contentChecksum 用于检测内容变化
 * - 同时保存 rawHtml 和 markdown 便于调试和重新处理
 */

/**
 * 项目概览实体
 */
export interface ProjectOverview {
  /** 项目唯一标识符（SHA-256 of githubUrl） */
  id: string;
  
  /** 原始 GitHub URL */
  githubUrl: string;
  
  /** zread.ai 项目页面 URL */
  zreadUrl: string;
  
  /** 项目标题 */
  title: string;
  
  /** 项目描述 */
  description: string;
  
  /** 项目摘要（可选） */
  summary?: string;
  
  /** 原始抓取的 HTML */
  rawHtml: string;
  
  /** 标准化的 Markdown 内容 */
  markdown: string;
  
  /** 内容校验和（SHA-256 of rawHtml） */
  contentChecksum: string;
  
  /** 项目元数据 */
  metadata: ProjectMetadata;
  
  /** 抓取时间 */
  scrapedAt: Date;
  
  /** 最后更新时间 */
  updatedAt: Date;
}

/**
 * 项目元数据
 * 
 * 包含从 GitHub 获取的统计信息
 */
export interface ProjectMetadata {
  /** 星标数 */
  stars?: number;
  
  /** Fork 数 */
  forks?: number;
  
  /** 主要编程语言 */
  language?: string;
  
  /** 项目标签 */
  topics?: string[];
  
  /** 许可证类型 */
  license?: string;
  
  /** 最后提交时间 */
  lastCommit?: string;
}
