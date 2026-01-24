/**
 * ScrapingJob.ts
 * 
 * 爬取任务实体 - 表示后台队列中的任务
 * 
 * 主要职责：
 * - 跟踪任务状态和生命周期
 * - 支持失败重试机制
 * - 记录任务执行时间
 * - 提供错误信息
 * 
 * 设计说明：
 * - id 使用确定性算法（SHA-256 of githubUrl）确保幂等性
 * - 支持多次重试，避免临时性错误导致任务失败
 * - 状态机：PENDING → PROCESSING → COMPLETED/FAILED
 */

/**
 * 爬取任务实体
 */
export interface ScrapingJob {
  /** 任务唯一标识符（SHA-256 of githubUrl） */
  id: string;
  
  /** 要爬取的 GitHub URL */
  githubUrl: string;
  
  /** 任务状态 */
  status: JobStatus;
  
  /** 已尝试次数 */
  attempts: number;
  
  /** 最大尝试次数 */
  maxAttempts: number;
  
  /** 错误信息（如果失败） */
  error?: string;
  
  /** 任务创建时间 */
  createdAt: Date;
  
  /** 任务开始时间 */
  startedAt?: Date;
  
  /** 任务完成时间 */
  completedAt?: Date;
}

/**
 * 任务状态枚举
 */
export enum JobStatus {
  /** 等待处理 */
  PENDING = 'pending',
  
  /** 正在处理 */
  PROCESSING = 'processing',
  
  /** 已完成 */
  COMPLETED = 'completed',
  
  /** 失败 */
  FAILED = 'failed',
  
  /** 重试中 */
  RETRYING = 'retrying',
}
