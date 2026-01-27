/**
 * QueuePort.ts
 * 
 * 任务队列接口 - 定义异步任务管理契约
 * 
 * 主要职责：
 * - 定义任务的添加和管理操作
 * - 支持单个和批量任务
 * - 提供任务状态查询和取消功能
 * 
 * 设计说明：
 * - 这是一个端口（Port），核心层通过此接口与队列交互
 * - 支持不同的队列实现（BullMQ、RabbitMQ 等）
 * - 任务处理由 Worker 负责，此接口只管理任务生命周期
 */

import type { JobStatus } from '../entities/ScrapingJob.js';

/**
 * 队列统计信息
 */
export interface QueueStats {
  /** 等待中的任务 */
  waiting: number;
  /** 暂停的任务 */
  paused: number;
  /** 正在处理的任务 */
  active: number;
  /** 已完成的任务 */
  completed: number;
  /** 失败的任务 */
  failed: number;
  /** 延迟的任务 */
  delayed: number;
  /** 优先级任务 */
  prioritized: number;
  /** 等待子任务的任务 */
  'waiting-children': number;
  /** 总任务数 */
  total: number;
  /** 成功率 (%) */
  successRate: number;
  /** 失败率 (%) */
  failureRate: number;
}

/**
 * 失败任务信息
 */
export interface FailedJobInfo {
  /** 任务 ID */
  jobId: string;
  /** GitHub URL */
  githubUrl: string;
  /** 失败原因 */
  failedReason?: string;
  /** 尝试次数 */
  attemptsMade: number;
  /** 失败时间 */
  failedAt?: Date;
}

/**
 * 任务队列接口
 */
export interface QueuePort {
  /**
   * 添加单个任务
   * 
   * @param githubUrl - GitHub 项目 URL
   * @returns 任务 ID
   */
  addJob(githubUrl: string): Promise<string>;
  
  /**
   * 批量添加任务
   * 
   * @param githubUrls - GitHub 项目 URL 数组
   * @returns 任务 ID 数组
   */
  addBatch(githubUrls: string[]): Promise<string[]>;
  
  /**
   * 查询任务状态
   * 
   * @param jobId - 任务 ID
   * @returns 任务状态
   */
  getJobStatus(jobId: string): Promise<JobStatus>;
  
  /**
   * 取消任务
   * 
   * @param jobId - 任务 ID
   */
  cancelJob(jobId: string): Promise<void>;
  
  /**
   * 获取队列统计信息
   * 
   * @returns 队列统计数据
   */
  getQueueStats(): Promise<QueueStats>;
  
  /**
   * 获取所有失败的任务
   * 
   * @returns 失败任务列表
   */
  getFailedJobs(): Promise<FailedJobInfo[]>;
  
  /**
   * 重试所有失败的任务
   * 
   * @returns 重试的任务数量
   */
  retryFailedJobs(): Promise<number>;
  
  /**
   * 清除所有任务（包括等待、活动、完成、失败等所有状态的任务）
   * 
   * @returns 清除的任务数量
   */
  clearAllJobs(): Promise<number>;
}
