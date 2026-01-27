#!/usr/bin/env node

/**
 * cli.ts
 * 
 * 命令行界面（CLI）入口 - 提供 13 个命令用于项目管理
 * 
 * 可用命令：
 * 1. ingest <url>           - 抓取单个 GitHub 项目
 * 2. batch <file>           - 批量抓取项目（从文件读取 URL 列表）
 * 3. list                   - 列出所有已抓取的项目
 * 4. count                  - 显示数据库中的项目总数
 * 5. get <id-or-url>        - 查看项目详情
 * 6. summary <id-or-url>    - 获取项目摘要
 * 7. delete <id>            - 删除项目
 * 8. job-status <job-id>    - 查看任务状态
 * 9. queue-stats            - 显示队列统计信息
 * 10. failed-jobs           - 列出所有失败的任务
 * 11. retry-failed          - 重试所有失败的任务
 * 12. clear-queue           - 清除队列中的所有任务
 * 13. prepare-rag [id]      - 准备 RAG 数据（单个或全部项目）
 * 14. export <id-or-url>    - 导出项目为 Markdown 文件
 * 15. export-all            - 导出所有项目
 * 16. export-batch          - 批量导出项目
 * 
 * 使用方式：
 * - 开发环境：npm run cli <command> [options]
 * - 生产环境：zread-gitminer <command> [options]
 * 
 * 架构说明：
 * - CLI 通过 SDK 层与核心业务逻辑交互
 * - 每个命令对应一个或多个 Use Case
 * - 使用 Commander.js 框架处理命令行参数
 * - 所有命令都包含错误处理和用户友好的输出
 */

import { Command } from 'commander';
import { createSDK } from '../api/sdk/index.js';
import { readFileSync } from 'fs';

const program = new Command();

program
  .name('zread-gitminer')
  .description('CLI tool for scraping GitHub project overviews from zread.ai')
  .version('0.2.0');

program
  .command('ingest')
  .description('Ingest a single GitHub project')
  .argument('<github-url>', 'GitHub repository URL')
  .action(async (githubUrl: string) => {
    const sdk = createSDK();
    try {
      console.log(`Ingesting project: ${githubUrl}`);
      const projectId = await sdk.ingestProject(githubUrl);
      console.log(`✓ Project ingested successfully: ${projectId}`);
    } catch (error) {
      console.error('✗ Failed to ingest project:', (error as Error).message);
      process.exit(1);
    } finally {
      await sdk.close();
    }
  });

program
  .command('batch')
  .description('Ingest multiple GitHub projects from a file')
  .argument('<file-path>', 'Path to file containing GitHub URLs (one per line)')
  .action(async (filePath: string) => {
    const sdk = createSDK();
    try {
      const content = readFileSync(filePath, 'utf-8');
      const urls = content
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line && !line.startsWith('#'));

      console.log(`Queueing ${urls.length} projects for ingestion...`);
      const jobIds = await sdk.ingestBatch(urls);
      console.log(`✓ ${jobIds.length} jobs queued successfully`);
      console.log('Job IDs:', jobIds.slice(0, 5).join(', '), '...');
    } catch (error) {
      console.error('✗ Failed to queue batch:', (error as Error).message);
      process.exit(1);
    } finally {
      await sdk.close();
    }
  });

program
  .command('list')
  .description('List ingested projects')
  .option('-l, --limit <number>', 'Maximum number of projects to list', '10')
  .option('-o, --offset <number>', 'Offset for pagination', '0')
  .action(async (options) => {
    const sdk = createSDK();
    try {
      const projects = await sdk.listProjects({
        limit: parseInt(options.limit),
        offset: parseInt(options.offset),
      });

      if (projects.length === 0) {
        console.log('No projects found');
        return;
      }

      console.log(`\nFound ${projects.length} project(s):\n`);
      for (const project of projects) {
        console.log(`ID: ${project.id}`);
        console.log(`Title: ${project.title}`);
        console.log(`URL: ${project.githubUrl}`);
        if (project.summary) {
          console.log(`Summary: ${project.summary}`);
        }
        console.log(`Scraped: ${project.scrapedAt.toISOString()}`);
        console.log('---');
      }
    } catch (error) {
      console.error('✗ Failed to list projects:', (error as Error).message);
      process.exit(1);
    } finally {
      await sdk.close();
    }
  });

program
  .command('count')
  .description('Display total number of projects in database')
  .action(async () => {
    const sdk = createSDK();
    try {
      const count = await sdk.countProjects();
      console.log(`\n📊 Total projects in database: ${count}\n`);
    } catch (error) {
      console.error('✗ Failed to count projects:', (error as Error).message);
      process.exit(1);
    } finally {
      await sdk.close();
    }
  });

program
  .command('get')
  .description('Get project details by ID or URL')
  .argument('<id-or-url>', 'Project ID or GitHub URL')
  .action(async (idOrUrl: string) => {
    const sdk = createSDK();
    try {
      const project = idOrUrl.startsWith('http')
        ? await sdk.getProjectByUrl(idOrUrl)
        : await sdk.getProject(idOrUrl);

      if (!project) {
        console.log('Project not found');
        return;
      }

      console.log('\nProject Details:\n');
      console.log(`ID: ${project.id}`);
      console.log(`Title: ${project.title}`);
      console.log(`Description: ${project.description}`);
      if (project.summary) {
        console.log(`Summary: ${project.summary}`);
      }
      console.log(`GitHub URL: ${project.githubUrl}`);
      console.log(`Zread URL: ${project.zreadUrl}`);
      console.log(`Scraped: ${project.scrapedAt.toISOString()}`);
      console.log(`Updated: ${project.updatedAt.toISOString()}`);
      console.log(`\nMetadata:`);
      console.log(JSON.stringify(project.metadata, null, 2));
    } catch (error) {
      console.error('✗ Failed to get project:', (error as Error).message);
      process.exit(1);
    } finally {
      await sdk.close();
    }
  });

program
  .command('summary')
  .description('Get project summary by ID or URL')
  .argument('<id-or-url>', 'Project ID or GitHub URL')
  .action(async (idOrUrl: string) => {
    const sdk = createSDK();
    try {
      const summary = await sdk.getProjectSummary(idOrUrl);

      if (!summary) {
        console.log('Project not found or summary not available');
        return;
      }

      console.log(summary);
    } catch (error) {
      console.error('✗ Failed to get summary:', (error as Error).message);
      process.exit(1);
    } finally {
      await sdk.close();
    }
  });

program
  .command('delete')
  .description('Delete a project by ID')
  .argument('<project-id>', 'Project ID')
  .action(async (projectId: string) => {
    const sdk = createSDK();
    try {
      await sdk.deleteProject(projectId);
      console.log(`✓ Project deleted: ${projectId}`);
    } catch (error) {
      console.error('✗ Failed to delete project:', (error as Error).message);
      process.exit(1);
    } finally {
      await sdk.close();
    }
  });

program
  .command('job-status')
  .description('Check the status of a job')
  .argument('<job-id>', 'Job ID')
  .action(async (jobId: string) => {
    const sdk = createSDK();
    try {
      const status = await sdk.getJobStatus(jobId);
      console.log(`Job ${jobId}: ${status}`);
    } catch (error) {
      console.error('✗ Failed to get job status:', (error as Error).message);
      process.exit(1);
    } finally {
      await sdk.close();
    }
  });

program
  .command('queue-stats')
  .description('Display queue statistics')
  .action(async () => {
    const sdk = createSDK();
    try {
      const stats = await sdk.getQueueStats();
      
      console.log('\n📊 Queue Statistics:\n');
      console.log('═══════════════════════════════════════');
      
      console.log('\n📋 Job Status:');
      console.log(`  Waiting:          ${stats.waiting.toString().padStart(6)}`);
      console.log(`  Active:           ${stats.active.toString().padStart(6)}`);
      console.log(`  Completed:        ${stats.completed.toString().padStart(6)}`);
      console.log(`  Failed:           ${stats.failed.toString().padStart(6)}`);
      console.log(`  Delayed:          ${stats.delayed.toString().padStart(6)}`);
      console.log(`  Paused:           ${stats.paused.toString().padStart(6)}`);
      console.log(`  Prioritized:      ${stats.prioritized.toString().padStart(6)}`);
      console.log(`  Waiting Children: ${stats['waiting-children'].toString().padStart(6)}`);
      console.log('  ─────────────────────────────');
      console.log(`  Total:            ${stats.total.toString().padStart(6)}`);
      
      console.log('\n📈 Performance:');
      console.log(`  Success Rate:     ${stats.successRate.toFixed(2)}%`);
      console.log(`  Failure Rate:     ${stats.failureRate.toFixed(2)}%`);
      
      console.log('\n💡 Queue Health:');
      if (stats.failed > stats.completed * 0.1) {
        console.log('  ⚠️  Warning: High failure rate detected!');
      } else if (stats.failed === 0 && stats.completed > 0) {
        console.log('  ✅ Excellent: No failures!');
      } else {
        console.log('  ✓  Good: Normal operation');
      }
      
      if (stats.waiting > 100) {
        console.log('  ⚠️  Warning: Large number of waiting jobs!');
      }
      
      console.log('\n═══════════════════════════════════════\n');
      
    } catch (error) {
      console.error('✗ Failed to get queue stats:', (error as Error).message);
      process.exit(1);
    } finally {
      await sdk.close();
    }
  });

program
  .command('failed-jobs')
  .description('List all failed jobs')
  .action(async () => {
    const sdk = createSDK();
    try {
      const failedJobs = await sdk.getFailedJobs();
      
      if (failedJobs.length === 0) {
        console.log('\n✓ No failed jobs found\n');
        return;
      }
      
      console.log(`\n❌ Failed Jobs (${failedJobs.length}):\n`);
      console.log('═══════════════════════════════════════════════════════════════\n');
      
      for (const job of failedJobs) {
        console.log(`Job ID: ${job.jobId}`);
        console.log(`URL: ${job.githubUrl}`);
        if (job.failedReason) {
          console.log(`Reason: ${job.failedReason}`);
        }
        console.log(`Attempts: ${job.attemptsMade}`);
        if (job.failedAt) {
          console.log(`Failed At: ${job.failedAt.toISOString()}`);
        }
        console.log('───────────────────────────────────────────────────────────────');
      }
      
      console.log(`\n💡 Tip: Use 'npm run cli retry-failed' to retry all failed jobs\n`);
      
    } catch (error) {
      console.error('✗ Failed to get failed jobs:', (error as Error).message);
      process.exit(1);
    } finally {
      await sdk.close();
    }
  });

program
  .command('retry-failed')
  .description('Retry all failed jobs')
  .action(async () => {
    const sdk = createSDK();
    try {
      const failedJobs = await sdk.getFailedJobs();
      
      if (failedJobs.length === 0) {
        console.log('\n✓ No failed jobs to retry\n');
        return;
      }
      
      console.log(`\nFound ${failedJobs.length} failed job(s). Retrying...\n`);
      
      const retriedCount = await sdk.retryFailedJobs();
      
      console.log(`✓ Successfully retried ${retriedCount} job(s)`);
      
      if (retriedCount < failedJobs.length) {
        console.log(`⚠️  Warning: ${failedJobs.length - retriedCount} job(s) could not be retried`);
      }
      
    } catch (error) {
      console.error('✗ Failed to retry jobs:', (error as Error).message);
      process.exit(1);
    } finally {
      await sdk.close();
    }
  });

program
  .command('clear-queue')
  .description('Clear all jobs from the queue')
  .action(async () => {
    const sdk = createSDK();
    try {
      const stats = await sdk.getQueueStats();
      const totalJobs = stats.total;
      
      if (totalJobs === 0) {
        console.log('\n✓ Queue is already empty\n');
        return;
      }
      
      console.log(`\n⚠️  Warning: This will clear ${totalJobs} job(s) from the queue.`);
      console.log('This includes waiting, active, completed, and failed jobs.\n');
      
      const clearedCount = await sdk.clearAllJobs();
      
      console.log(`✓ Successfully cleared ${clearedCount} job(s) from the queue\n`);
      
    } catch (error) {
      console.error('✗ Failed to clear queue:', (error as Error).message);
      process.exit(1);
    } finally {
      await sdk.close();
    }
  });

program
  .command('prepare-rag')
  .description('Prepare RAG artifacts for a project')
  .argument('[project-id]', 'Project ID (omit to process all projects)')
  .action(async (projectId?: string) => {
    const sdk = createSDK();
    try {
      if (projectId) {
        console.log(`Preparing RAG artifacts for project: ${projectId}`);
        await sdk.prepareRagArtifacts(projectId);
        console.log('✓ RAG artifacts prepared');
      } else {
        console.log('Preparing RAG artifacts for all projects...');
        await sdk.prepareAllRagArtifacts();
        console.log('✓ RAG artifacts prepared for all projects');
      }
    } catch (error) {
      console.error('✗ Failed to prepare RAG artifacts:', (error as Error).message);
      process.exit(1);
    } finally {
      await sdk.close();
    }
  });

program
  .command('export')
  .description('Export project markdown to file')
  .argument('<project-id-or-url>', 'Project ID or GitHub URL')
  .option('-o, --output <path>', 'Output file path (default: auto-generated)')
  .action(async (projectIdOrUrl: string, options) => {
    const sdk = createSDK();
    try {
      console.log(`Exporting project: ${projectIdOrUrl}`);
      const outputPath = await sdk.exportProject(projectIdOrUrl, options.output);
      console.log(`✓ Exported to: ${outputPath}`);
    } catch (error) {
      console.error('✗ Failed to export project:', (error as Error).message);
      process.exit(1);
    } finally {
      await sdk.close();
    }
  });

program
  .command('export-all')
  .description('Export all projects to directory')
  .option('-d, --output-dir <dir>', 'Output directory', './exports')
  .action(async (options) => {
    const sdk = createSDK();
    try {
      console.log(`Exporting all projects to: ${options.outputDir}`);
      const results = await sdk.exportAllProjects(options.outputDir);
      
      const succeeded = results.filter(r => r.success).length;
      const failed = results.filter(r => !r.success).length;
      
      console.log(`\n✓ Export completed:`);
      console.log(`  - Succeeded: ${succeeded}`);
      console.log(`  - Failed: ${failed}`);
      
      if (failed > 0) {
        console.log('\nFailed exports:');
        results.filter(r => !r.success).forEach(r => {
          console.log(`  ✗ ${r.githubUrl}: ${r.error}`);
        });
      }
    } catch (error) {
      console.error('✗ Failed to export projects:', (error as Error).message);
      process.exit(1);
    } finally {
      await sdk.close();
    }
  });

program
  .command('export-batch')
  .description('Export multiple projects to directory')
  .option('-f, --file <path>', 'File with project IDs or URLs (one per line)')
  .option('-d, --output-dir <dir>', 'Output directory', './exports')
  .argument('[ids...]', 'Project IDs or URLs')
  .action(async (ids: string[], options) => {
    const sdk = createSDK();
    try {
      let projectIds = ids;
      
      if (options.file) {
        const content = readFileSync(options.file, 'utf-8');
        projectIds = content
          .split('\n')
          .map((line) => line.trim())
          .filter((line) => line && !line.startsWith('#'));
      }
      
      if (projectIds.length === 0) {
        console.error('✗ No project IDs provided');
        process.exit(1);
      }
      
      console.log(`Exporting ${projectIds.length} projects to: ${options.outputDir}`);
      const results = await sdk.exportProjects(projectIds, options.outputDir);
      
      const succeeded = results.filter(r => r.success).length;
      const failed = results.filter(r => !r.success).length;
      
      console.log(`\n✓ Export completed:`);
      console.log(`  - Succeeded: ${succeeded}`);
      console.log(`  - Failed: ${failed}`);
      
      if (failed > 0) {
        console.log('\nFailed exports:');
        results.filter(r => !r.success).forEach(r => {
          console.log(`  ✗ ${r.githubUrl}: ${r.error}`);
        });
      }
    } catch (error) {
      console.error('✗ Failed to export projects:', (error as Error).message);
      process.exit(1);
    } finally {
      await sdk.close();
    }
  });

program.parse();
