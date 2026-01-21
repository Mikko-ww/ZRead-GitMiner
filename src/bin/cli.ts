#!/usr/bin/env node

import { Command } from 'commander';
import { createSDK } from '../api/sdk/index.js';
import { readFileSync } from 'fs';

const program = new Command();

program
  .name('zread-gitminer')
  .description('CLI tool for scraping GitHub project overviews from zread.ai')
  .version('0.1.0');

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
        console.log('✓ s prepared for all projects');
      }
    } catch (error) {
      console.error('✗ Failed to prepare RAG artifacts:', (error as Error).message);
      process.exit(1);
    } finally {
      await sdk.close();
    }
  });

program.parse();
