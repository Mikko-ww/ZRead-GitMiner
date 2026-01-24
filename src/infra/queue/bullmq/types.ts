/**
 * types.ts
 * 
 * BullMQ 任务类型定义
 * 
 * 定义任务数据、结果和进度的类型结构
 */

import type { JobStatus } from '../../../core/entities/ScrapingJob.js';

/**
 * 任务数据
 * 
 * 传递给 Worker 的任务输入
 */
export interface JobData {
  /** GitHub 项目 URL */
  githubUrl: string;
  
  /** 任务唯一标识符 */
  jobId: string;
}

/**
 * 任务结果
 * 
 * Worker 返回的任务输出
 */
export interface JobResult {
  /** 生成的项目 ID */
  projectId: string;
  
  /** GitHub 项目 URL */
  githubUrl: string;
  
  /** 抓取完成时间 */
  scrapedAt: Date;
}

/**
 * 任务进度
 * 
 * 任务执行过程中的状态信息
 */
export interface JobProgress {
  /** 任务状态 */
  status: JobStatus;
  
  /** 已尝试次数 */
  attempts: number;
  
  /** 错误信息（如果有） */
  error?: string;
}
