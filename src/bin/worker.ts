#!/usr/bin/env node

/**
 * worker.ts
 * 
 * 后台任务处理器 - 处理队列中的爬取任务
 * 
 * 主要功能：
 * - 启动 BullMQ Worker 监听任务队列
 * - 处理批量爬取任务
 * - 优雅关闭（响应 SIGINT/SIGTERM 信号）
 * - 错误处理和日志记录
 * 
 * 使用方式：
 * ```bash
 * npm run worker
 * ```
 * 
 * 架构说明：
 * - Worker 从 Redis 队列中获取任务
 * - 每个任务独立处理，失败不影响其他任务
 * - 支持水平扩展（可启动多个 Worker 实例）
 * - 使用 SDK 封装的业务逻辑
 */

import { createSDK } from '../api/sdk/index.js';

/**
 * 主函数 - 启动 Worker 并处理信号
 */
async function main() {
  const sdk = createSDK();

  console.log('Starting ZRead-GitMiner worker...');

  process.on('SIGINT', async () => {
    console.log('\nShutting down worker...');
    await sdk.stopWorker();
    await sdk.close();
    process.exit(0);
  });

  process.on('SIGTERM', async () => {
    console.log('\nShutting down worker...');
    await sdk.stopWorker();
    await sdk.close();
    process.exit(0);
  });

  try {
    await sdk.startWorker();
    console.log('Worker started successfully. Press Ctrl+C to stop.');
  } catch (error) {
    console.error('Failed to start worker:', (error as Error).message);
    await sdk.close();
    process.exit(1);
  }
}

main();
