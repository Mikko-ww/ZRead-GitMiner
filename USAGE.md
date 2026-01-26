# ZRead-GitMiner Usage Guide

Complete guide for using ZRead-GitMiner to scrape, process, and prepare GitHub project data for RAG applications.

---

## Table of Contents

- [Quick Start](#quick-start)
- [Installation](#installation)
- [Configuration](#configuration)
- [Usage Methods](#usage-methods)
  - [CLI Usage](#cli-usage)
  - [SDK Usage](#sdk-usage)
  - [Worker Process](#worker-process)
- [Common Workflows](#common-workflows)
- [Advanced Features](#advanced-features)
- [Troubleshooting](#troubleshooting)
- [Best Practices](#best-practices)

---

## Quick Start

Get up and running in 5 minutes:

```bash
# 1. Clone and install
git clone <repository-url>
cd ZRead-GitMiner
npm install

# 2. Build the project
npm run build

# 3. Configure (optional - uses defaults if skipped)
cp .env.example .env

# 4. Ingest your first project
npm run cli ingest https://github.com/facebook/react

# 5. View the results
npm run cli list
```

---

## Installation

### Prerequisites

Before installing, ensure you have:

- **Node.js 18+** - Required for ESM support
- **Redis** - Required for task queue (BullMQ)
- **Git** - For cloning the repository

### Step-by-Step Installation

```bash
# 1. Clone the repository
git clone <repository-url>
cd ZRead-GitMiner

# 2. Install dependencies
npm install

# 3. Build TypeScript to JavaScript
npm run build

# 4. Verify installation
node dist/verify.js
```

### Installing Redis

**macOS (Homebrew):**
```bash
brew install redis
brew services start redis
```

**Ubuntu/Debian:**
```bash
sudo apt-get install redis-server
sudo systemctl start redis
```

**Windows:**
```bash
# Use WSL2 or download from https://redis.io/download
```

**Docker:**
```bash
docker run -d -p 6379:6379 redis:alpine
```

---

## Configuration

### Environment Variables

Create a `.env` file in the project root:

```env
# Database Configuration
DB_PATH=./output/zread-gitminer.db    # SQLite database path
DB_WAL=true                          # Enable Write-Ahead Logging

# Redis Configuration
REDIS_HOST=localhost                 # Redis server host
REDIS_PORT=6379                      # Redis server port
REDIS_PASSWORD=                      # Redis password (if required)

# Scraper Configuration
SCRAPER_USER_AGENT=ZRead-GitMiner/0.1.0  # User agent for requests
SCRAPER_TIMEOUT=30000                     # Request timeout (ms)
SCRAPER_MAX_RETRIES=3                     # Max retry attempts
SCRAPER_HEADLESS=true                     # Run browser in headless mode
SCRAPER_LANGUAGE=en                       # Language: 'en' (English) or 'zh' (Chinese)

# Queue Configuration
QUEUE_CONCURRENCY=5                  # Number of concurrent jobs
QUEUE_MAX_JOBS=100                   # Maximum jobs in queue

# RAG Configuration
RAG_CHUNK_SIZE=800                   # Text chunk size (characters)
RAG_CHUNK_OVERLAP=200                # Overlap between chunks

# Logging Configuration
LOG_LEVEL=info                       # Log level (debug, info, warn, error)
```

### Configuration Options Explained

| Option | Description | Default | Recommended |
|--------|-------------|---------|-------------|
| `DB_PATH` | SQLite database file location | `./output/zread-gitminer.db` | Use absolute path in production |
| `DB_WAL` | Enable WAL mode for better concurrency | `true` | Keep enabled |
| `REDIS_HOST` | Redis server hostname | `localhost` | Use Redis cluster in production |
| `SCRAPER_TIMEOUT` | Max time to wait for page load | `30000` | Increase for slow networks |
| `SCRAPER_HEADLESS` | Run browser without GUI | `true` | Set to `false` for debugging |
| `SCRAPER_LANGUAGE` | Content language | `en` | `en` for English, `zh` for Chinese |
| `QUEUE_CONCURRENCY` | Parallel job processing | `5` | Adjust based on CPU/memory |
| `RAG_CHUNK_SIZE` | Size of text chunks for RAG | `800` | 500-1000 for most models |
| `RAG_CHUNK_OVERLAP` | Overlap to preserve context | `200` | 20-30% of chunk size |

---

## Language Configuration

ZRead-GitMiner supports scraping content in multiple languages. Configure the language by setting the `SCRAPER_LANGUAGE` environment variable in your `.env` file.

### Supported Languages

**English (Default):**
```env
SCRAPER_LANGUAGE=en
```

**Chinese:**
```env
SCRAPER_LANGUAGE=zh
```

### How It Works

When you set the language, the scraper automatically:
- Sets the browser locale (`en-US` for English, `zh-CN` for Chinese)
- Sends the appropriate `Accept-Language` HTTP headers
- Retrieves content from zread.ai in the specified language

### Example Usage

**Scraping in English:**
```bash
# Set in .env
SCRAPER_LANGUAGE=en

# Run scraper
npm run cli ingest https://github.com/facebook/react
```

**Scraping in Chinese:**
```bash
# Set in .env
SCRAPER_LANGUAGE=zh

# Run scraper
npm run cli ingest https://github.com/ant-design/ant-design
```

### Language-Specific Projects

Some projects have better documentation in specific languages:

**Best in English:**
- React, Vue.js, Angular
- Node.js, Express, Next.js
- TensorFlow, PyTorch

**Best in Chinese:**
- Ant Design, Element Plus
- Vue Element Admin
- Taro, uni-app

---

## Usage Methods

### CLI Usage

The CLI provides 14 commands for managing projects:

#### 1. Ingest a Single Project

Scrape and store a single GitHub project:

```bash
npm run cli ingest <github-url>

# Example
npm run cli ingest https://github.com/facebook/react
```

**Output:**
```
Ingesting project: https://github.com/facebook/react
✓ Project ingested successfully: proj_abc123xyz
```

#### 2. Batch Ingest Multiple Projects

Process multiple projects from a file:

```bash
npm run cli batch <file-path>

# Example
npm run cli batch ./urls.txt
```

**File Format (`urls.txt`):**
```
https://github.com/facebook/react
https://github.com/microsoft/vscode
https://github.com/vercel/next.js
# Comments are supported
https://github.com/nodejs/node
```

**Output:**
```
Queueing 4 projects for ingestion...
✓ 4 jobs queued successfully
Job IDs: job_abc123, job_def456, job_ghi789, ...
```

#### 3. List Projects

View all ingested projects:

```bash
npm run cli list [options]

# Options:
#   -l, --limit <number>   Maximum number of projects (default: 10)
#   -o, --offset <number>  Pagination offset (default: 0)

# Examples
npm run cli l run cli list --limit 20
npm run cli list --limit 10 --offset 10
```

**Output:**
```
Found 3 project(s):

ID: proj_abc123xyz
Title: React
URL: https://github.com/facebook/react
Scraped: 2024-01-15T10:30:00.000Z
---
ID: proj_def456uvw
Title: Visual Studio Code
URL: https://github.com/microsoft/vscode
Scraped: 2024-01-15T10:35:00.000Z
---
```

#### 4. Get Project Details

Retrieve detailed information about a project:

```bash
npm run cli get <id-or-url>

# Examples
npm run cli get proj_abc123xyz
npm run cli get https://github.com/facebook/react
```

**Output:**
```
Project Details:

ID: proj_abc123xyz
Title: React
Description: A declarative, efficient, and flexible JavaScript library...
GitHub URL: https://github.com/facebook/react
Zread URL: https://zread.ai/github/facebook/react
Scraped: 2024-01-15T10:30:00.000Z
Updated: 2024-01-15T10:30:00.000Z

Metadata:
{
  "stars": 220000,
  "language": "JavaScript",
  "topics": ["react", "javascript", "ui"]
}
```

#### 5. Get Project Summary

Retrieve only the project summary (without full details):

```bash
npm run cli summary <id-or-url>

# Examples
npm run cli summary proj_abc123xyz
npm run cli summary https://github.com/facebook/react
```

**Output:**
```
React is a JavaScript library for building user interfaces. It lets you compose complex UIs from small and isolated pieces of code called "components".
```

**Note:** If the project doesn't exist or has no summary, it will display:
```
Project not found or summary not available
```

#### 6. Delete a Project

Remove a project and its associated data:

```bash
npm run cli delete <project-id>

# Example
npm run cli delete proj_abc123xyz
```

**Output:**
```
✓ Project deleted: proj_abc123xyz
```

#### 7. Check Job Status

Monitor the status of a queued job:

```bash
npm run cli job-status <job-id>

# Example
npm run cli job-status job_abc123
```

**Possible Statuses:**
- `waiting` - Job is queued
- `active` - Job is being processed
- `completed` - Job finished successfully
- `failed` - Job encountered an error

#### 8. Display Queue Statistics

View comprehensive statistics about the job queue:

```bash
npm run cli queue-stats
```

**Output:**
```
📊 Queue Statistics:

═══════════════════════════════════════

📋 Job Status:
  Waiting:               5
  Active:                2
  Completed:           100
  Failed:                3
  Delayed:               1
  Paused:                0
  Prioritized:           0
  Waiting Children:      0
  ─────────────────────────────
  Total:               111

📈 Performance:
  Success Rate:     97.09%
  Failure Rate:      2.91%

💡 Queue Health:
  ✓  Good: Normal operation

═══════════════════════════════════════
```

**Use Cases:**
- Monitor queue health and job processing
- Check if jobs are being processed
- Identify bottlenecks (too many waiting jobs)
- Track success/failure rates
- Detect issues before they become critical

**Health Indicators:**
- ✅ **Excellent**: No failures, all jobs completing successfully
- ✓ **Good**: Normal operation with acceptable failure rate (<10%)
- ⚠️ **Warning**: High failure rate (>10%) or too many waiting jobs (>100)

#### 9. List Failed Jobs

View all jobs that have failed:

```bash
npm run cli failed-jobs
```

**Output:**
```
❌ Failed Jobs (3):

═══════════════════════════════════════════════════════════════

Job ID: abc123-1234567890
URL: https://github.com/user/repo1
Reason: Timeout after 30000ms
Attempts: 3
Failed At: 2024-01-15T10:30:00.000Z
───────────────────────────────────────────────────────────────
Job ID: def456-0987654321
URL: https://github.com/user/repo2
Reason: Scraping completed but no data was collected
Attempts: 3
Failed At: 2024-01-15T11:45:00.000Z
───────────────────────────────────────────────────────────────

💡 Tip: Use 'npm run cli retry-failed' to retry all failed jobs
```

**Use Cases:**
- Identify which projects failed to scrape
- Understand failure reasons
- Monitor job retry attempts
- Troubleshoot scraping issues

#### 10. Retry Failed Jobs

Retry all failed jobs in the queue:

```bash
npm run cli retry-failed
```

**Output:**
```
Found 3 failed job(s). Retrying...

✓ Successfully retried 3 job(s)
```

**Use Cases:**
- Recover from temporary network issues
- Retry after fixing configuration problems
- Resume processing after system maintenance
- Handle transient errors automatically

**Note:** Jobs will be retried with the same configuration. If jobs consistently fail, check the failure reasons with `failed-jobs` command first.

#### 11. Prepare RAG Artifacts

Generate text chunks and prepare for vector embeddings:

```bash
npm run cli prepare-rag [project-id]

# Examples
npm run cli prepare-rag proj_abc123xyz    # Single project
npm run cli prepare-rag                   # All projects
```

**Output:**
```
Preparing RAG artifacts for project: proj_abc123xyz
✓ RAG artifacts prepared
```

#### 12. Start Worker Process

Run background worker to process queued jobs:

```bash
npm run worker
```

**Output:**
```
Worker started, processing jobs...
[INFO] Processing job: job_abc123
[INFO] Job completed: job_abc123
```

#### 10. Export Project Markdown

Export a single project's markdown to a file:

```bash
npm run cli -- export <project-id-or-url> [--output <path>]

# Examples
npm run cli -- export proj_abc123xyz
npm run cli -- export https://github.com/facebook/react --output ./react.md
```

**Output:**
```
Exporting project: https://github.com/facebook/react
✓ Exported to: facebook-react.md
```

**File Format:**
```markdown
---
title: React
github_url: https://github.com/facebook/react
zread_url: https://zread.ai/facebook/react
scraped_at: 2024-01-15T10:30:00.000Z
updated_at: 2024-01-15T10:30:00.000Z
---

# React

[Project markdown content...]
```

#### 11. Export All Projects

Export all projects to a directory:

```bash
npm run cli -- export-all [--output-dir <dir>]

# Examples
npm run cli -- export-all
npm run cli -- export-all --output-dir ./my-exports
```

**Output:**
```
Exporting all projects to: ./exports

✓ Export completed:
  - Succeeded: 10
  - Failed: 0
```

#### 12. Export Multiple Projects

Export specific projects in batch:

```bash
npm run cli -- export-batch [ids...] [--file <path>] [--output-dir <dir>]

# Examples - by IDs
npm run cli -- export-batch proj_abc123 proj_def456 --output-dir ./exports

# Example - from file
npm run cli -- export-batch --file ./project-ids.txt --output-dir ./exports
```

**File Format (`project-ids.txt`):**
```
proj_abc123xyz
https://github.com/facebook/react
proj_def456uvw
# Comments are supported
https://github.com/vuejs/vue
```

**Output:**
```
Exporting 4 projects to: ./exports

✓ Export completed:
  - Succeeded: 3
  - Failed: 1

Failed exports:
  ✗ proj_invalid: Project not found
```

---

### SDK Usage

Use ZRead-GitMiner programmatically in your Node.js applications:

#### Basic Setup

```typescript
import { createSDK } from 'zread-gitminer';

// Create SDK instance
const sdk = createSDK();

// Always close when done
try {
  // Your code here
} finally {
  await sdk.close();
}
```

#### Single Project Ingestion

```typescript
import { createSDK } from 'zread-gitminer';

const sdk = createSDK();

try {
  const projectId = await sdk.ingestProject(
    'https://github.com/facebook/react'
  );
  
  console.log('Project ID:', projectId);
} catch (error) {
  console.error('Ingestion failed:', error);
} finally {
  await sdk.close();
}
```

#### Batch Ingestion

```typescript
import { createSDK } from 'zread-gitminer';

const sdk = createSDK();

try {
  const urls = [
    'https://github.com/facebook/react',
    'https://github.com/microsoft/vscode',
    'https://github.com/vercel/next.js',
  ];
  
  const jobIds = await sdk.ingestBatch(urls);
  
  console.log('Queued jobs:', jobIds);
  
  // Monitor job status
  for (const jobId of jobIds) {
    const status = await sdk.getJobStatus(jobId);
    console.log(`Job ${jobId}: ${status}`);
  }
} finally {
  await sdk.close();
}
```

#### Query Projects

```typescript
import { createSDK } from 'zread-gitminer';

const sdk = createSDK();

try {
  // List projects with pagination
  const projects = await sdk.listProjects({
    limit: 10,
    offset: 0,
  });
  
  for (const project of projects) {
    console.log(`${project.title} - ${project.githubUrl}`);
  }
  
  // Get specific project
  const project = await sdk.getProject('proj_abc123xyz');
  console.log('Project:', project);
  
  // Get project by URL
  const projectByUrl = await sdk.getProjectByUrl(
    'https://github.com/facebook/react'
  );
  console.log('Project:', projectByUrl);
} finally {
  await sdk.close();
}
```

#### Search Similar Projects

```typescript
import { createSDK } from 'zread-gitminer';

const sdk = createSDK();

try {
  // Assuming you have an embedding vector
  const embedding = new Float32Array(1536); // Your embedding
  
  const results = await sdk.searchSimilar(embedding, 5);
  
  for (const result of results) {
    console.log(`${result.project.title} - Score: ${result.score}`);
  }
} finally {
  await sdk.close();
}
```

#### Prepare RAG Artifacts

```typescript
import { createSDK } from 'zread-gitminer';

const sdk = createSDK();

try {
  // Prepare for single project
  await sdk.prepareRagArtifacts('proj_abc123xyz');
  
  // Or prepare for all projects
  await sdk.prepareAllRagArtifacts();
  
  console.log('RAG artifacts ready');
} finally {
  await sdk.close();
}
```

#### Delete Projects

```typescript
import { createSDK } from 'zread-gitminer';

const sdk = createSDK();

try {
  await sdk.deleteProject('proj_abc123xyz');
  console.log('Project deleted');
} finally {
  await sdk.close();
}
```

---

### Worker Process

The worker process handles background job processing:

#### Starting the Worker

```bash
npm run worker
```

#### Worker Behavior

- Connects to Redis queue
- Processes jobs with configured concurrency
- Automatically retries failed jobs
- Logs all operations

#### Running Multiple Workers

For high-throughput scenarios, run multiple workers:

```bash
# Terminal 1
npm run worker

# Terminal 2
npm run worker

# Terminal 3
npm run worker
```

#### Worker Configuration

Adjust concurrency in `.env`:

```env
QUEUE_CONCURRENCY=5  # Jobs per worker
```

**Total throughput = QUEUE_CONCURRENCY × Number of Workers**

---

## Common Workflows

### Workflow 1: Single Project Analysis

```bash
# 1. Ingest the project
npm run cli ingest https://github.com/facebook/react

# 2. View project details
npm run cli get https://github.com/facebook/react

# 3. Prepare for RAG
npm run cli prepare-rag proj_abc123xyz

# 4. Query the data (via SDK)
```

### Workflow 2: Batch Processing

```bash
# 1. Create URL list
cat > projects.txt << EOF
https://github.com/facebook/react
https://github.com/microsoft/vscode
https://github.com/vercel/next.js
https://github.com/nodejs/node
EOF

# 2. Queue all projects
npm run cli batch projects.txt

# 3. Start worker to process
npm run worker

# 4. Monitor progress
npm run cli list
```

### Workflow 3: Continuous Monitoring

```typescript
import { createSDK } from 'zread-gitminer';

const sdk = createSDK();

async function monitorProjects() {
  const urls = [
    'https://github.com/facebook/react',
    'https://github.com/microsoft/vscode',
  ];
  
  // Ingest projects
  const jobIds = await sdk.ingestBatch(urls);
  
  // Poll until complete
  while (true) {
    let allComplete = true;
    
    for (const jobId of jobIds) {
      const status = await sdk.getJobStatus(jobId);
      console.log(`Job ${jobId}: ${status}`);
      
      if (status !== 'completed' && status !== 'failed') {
        allComplete = false;
      }
    }
    
    if (allComplete) break;
    
    await new Promise(resolve => setTimeout(resolve, 5000));
  }
  
  console.log('All jobs complete!');
  await sdk.close();
}

monitorProjects();
```

### Workflow 4: RAG Integration

```typescript
import { createSDK } from 'zread-gitminer';
import OpenAI from 'openai';

const sdk = createSDK();
const openai = new OpenAI();

async function prepareForRAG() {
  // 1. Ingest project
  const projectId = await sdk.ingestProject(
    'https://github.com/facebook/react'
  );
  
  // 2. Prepare chunks
  await sdk.prepareRagArtifacts(projectId);
  
  // 3. Get chunks
  const project = await sdk.getProject(projectId);
  const chunks = project.chunks; // Array of text chunks
  
  // 4. Generate embeddings
  for (const chunk of chunks) {
    const response = await openai.embeddings.create({
      model: 'text-embedding-3-small',
      input: chunk.content,
    });
    
    const embedding = response.data[0].embedding;
    
    // 5. Store embedding
    await sdk.storeEmbedding(chunk.id, embedding);
  }
  
  console.log('RAG preparation complete!');
  await sdk.close();
}

prepareForRAG();
```

---

## Advanced Features

### Custom Configuration

Override default configuration programmatically:

```typescript
import { createSDK } from 'zread-gitminer';

const sdk = createSDK({
  database: {
    path: './custom-db.sqlite',
    wal: true,
  },
  scraper: {
    timeout: 60000,
    maxRetries: 5,
    headless: false,
  },
  rag: {
    chunkSize: 1000,
    chunkOverlap: 250,
  },
});
```

### Error Handling

```typescript
import { createSDK } from 'zread-gitminer';
import { 
  ScraperError, 
  PersistenceError, 
  ValidationError 
} from 'zread-gitminer';

const sdk = createSDK();

try {
  await sdk.ingestProject('https://github.com/invalid/repo');
} catch (error) {
  if (error instanceof ScraperError) {
    console.error('Scraping failed:', error.message);
    console.error('Error code:', error.code);
  } else if (error instanceof PersistenceError) {
    console.error('Database error:', error.message);
  } else if (error instanceof ValidationError) {
    console.error('Invalid input:', error.message);
  } else {
    console.error('Unknown error:', error);
  }
} finally {
  await sdk.close();
}
```

### Logging

Access structured logs:

```typescript
import { createLogger } from 'zread-gitminer';

const logger = createLogger('my-app');

logger.info('Starting ingestion', { url: 'https://github.com/...' });
logger.error('Ingestion failed', { error: 'Timeout' });
logger.debug('Processing chunk', { chunkId: 'chunk_123' });
```

### Database Access

Direct database access for advanced queries:

```typescript
import { getDatabase } from 'zread-gitminer';
import { eq } from 'drizzle-orm';

const db = getDatabase();

// Custom query
const projects = await db
  .select()
  .from(projectsTable)
  .where(eq(projectsTable.language, 'TypeScript'))
  .limit(10);

console.log('TypeScript projects:', projects);
```

---

## Troubleshooting

### Common Issues

#### 1. Redis Connection Failed

**Error:**
```
Error: connect ECONNREFUSED 127.0.0.1:6379
```

**Solution:**
```bash
# Check if Redis is running
redis-cli ping

# If not running, start Redis
brew services start redis  # macOS
sudo systemctl start redis # Linux
```

#### 2. Playwright Browser Not Found

**Error:**
```
Error: Executable doesn't exist at /path/to/browser
```

**Solution:**
```bash
# Install Playwright browsers
npx playwright install
```

#### 3. Database Locked

**Error:**
```
Error: SQLITE_BUSY: database is locked
```

**Solution:**
- Ensure WAL mode is enabled (`DB_WAL=true`)
- Close all connections properly
- Reduce concurrency

#### 4. Scraping Timeout

**Error:**
```
ScraperError: Request timeout after 30000ms
```

**Solution:**
```env
# Increase timeout in .env
SCRAPER_TIMEOUT=60000
```

#### 5. Memory Issues

**Error:**
```
JavaScript heap out of memory
```

**Solution:**
```bash
# Increase Node.js memory limit
NODE_OPTIONS="--max-old-space-size=4096" npm run worker
```

### Debug Mode

Enable debug logging:

```env
LOG_LEVEL=debug
```

Run scraper in non-headless mode:

```env
SCRAPER_HEADLESS=false
```

---

## Best Practices

### 1. Resource Management

Always close SDK connections:

```typescript
const sdk = createSDK();
try {
  // Your code
} finally {
  await sdk.close(); // Always close!
}
```

### 2. Error Handling

Handle errors gracefully:

```typescript
try {
  await sdk.ingestProject(url);
} catch (error) {
  logger.error('Ingestion failed', { url, error });
  // Implement retry logic or alerting
}
```

### 3. Rate Limiting

Respect rate limits when scraping:

```typescript
// Use batch processing with delays
for (const url of urls) {
  await sdk.ingestProject(url);
  await new Promise(resolve => setTimeout(resolve, 1000)); // 1s delay
}
```

### 4. Monitoring

Monitor job queue health:

```typescript
async function monitorQueue() {
  const stats = await sdk.getQueueStats();
  console.log('Waiting:', stats.waiting);
  console.log('Active:', stats.active);
  console.log('Completed:', stats.completed);
  console.log('Failed:', stats.failed);
}
```

### 5. Data Validation

Validate URLs before ingestion:

```typescript
function isValidGitHubUrl(url: string): boolean {
  return /^https:\/\/github\.com\/[\w-]+\/[\w-]+$/.test(url);
}

if (isValidGitHubUrl(url)) {
  await sdk.ingestProject(url);
} else {
  console.error('Invalid GitHub URL:', url);
}
```

### 6. Chunk Size Optimization

Adjust chunk size based on your embedding model:

| Model | Recommended Chunk Size | Overlap |
|-------|----------------------|---------|
| OpenAI text-embedding-3-small | 800-1000 | 200-250 |
| OpenAI text-embedding-3-large | 1000-1500 | 250-300 |
| Cohere embed-english-v3.0 | 500-800 | 100-200 |
| Custom models | Test and optimize | 20-30% of size |

### 7. Production Deployment

**Use environment-specific configurations:**

```bash
# Development
NODE_ENV=development npm run worker

# Production
NODE_ENV=production npm run worker
```

**Use process managers:**

```bash
# PM2
pm2 start dist/bin/worker.js --name zread-worker -i 4

# Docker
docker-compose up -d
```

**Monitor logs:**

```bash
# Structured JSON logs for easy parsing
tail -f logs/app.log | jq .
```

---

## Performance Tips

### 1. Optimize Concurrency

```env
# Balance between throughput and resource usage
QUEUE_CONCURRENCY=5  # Start here
```

### 2. Use Multiple Workers

```bash
# Run 4 workers for 4x throughput
pm2 start dist/bin/worker.js -i 4
```

### 3. Enable WAL Mode

```env
# Better concurrency for SQLite
DB_WAL=true
```

### 4. Batch Operations

```typescript
// Better: Batch insert
await sdk.ingestBatch(urls);

// Worse: Individual inserts
for (const url of urls) {
  await sdk.ingestProject(url);
}
```

### 5. Connection Pooling

```typescript
// Reuse SDK instance
const sdk = createSDK();

for (const url of urls) {
  await sdk.ingestProject(url);
}

await sdk.close(); // Close once at the end
```

---

## Next Steps

- **Integrate with your RAG system**: Use the SDK to feed data into your vector database
- **Automate monitoring**: Set up cron jobs to re-scrape projects periodically
- **Scale horizontally**: Deploy multiple workers across servers
- **Add custom processors**: Extend the system with custom markdown processors
- **Build a dashboard**: Create a web UI for managing projects

---

## Support

For issues, questions, or contributions:

- **GitHub Issues**: Report bugs and request features
- **Documentation**: See [README.md](./README.md) for architecture details
- **Examples**: Check `examples/` directory for code samples

---

**Happy scraping! 🚀**
