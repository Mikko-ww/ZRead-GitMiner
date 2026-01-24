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
}
