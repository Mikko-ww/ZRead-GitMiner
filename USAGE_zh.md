# ZRead-GitMiner 使用指南

使用 ZRead-GitMiner 抓取、处理和准备 GitHub 项目数据用于 RAG 应用的完整指南。

---

## 目录

- [快速开始](#快速开始)
- [安装](#安装)
- [配置](#配置)
- [使用方法](#使用方法)
  - [CLI 使用](#cli-使用)
  - [SDK 使用](#sdk-使用)
  - [Worker 进程](#worker-进程)
- [常见工作流程](#常见工作流程)
- [高级功能](#高级功能)
- [故障排除](#故障排除)
- [最佳实践](#最佳实践)

---

## 快速开始

5 分钟内快速上手：

```bash
# 1. 克隆并安装
git clone <repository-url>
cd ZRead-GitMiner
npm install

# 2. 构建项目
npm run build

# 3. 配置（可选 - 如果跳过则使用默认值）
cp .env.example .env

# 4. 抓取你的第一个项目
npm run cli ingest https://github.com/facebook/react

# 5. 查看结果
npm run cli list
```

---

## 安装

### 前置要求

安装前，请确保你已安装：

- **Node.js 18+** - ESM 支持所需
- **Redis** - 任务队列所需（BullMQ）
- **Git** - 用于克隆仓库

### 分步安装指南

```bash
# 1. 克隆仓库
git clone <repository-url>
cd ZRead-GitMiner

# 2. 安装依赖
npm install

# 3. 将 TypeScript 构建为 JavaScript
npm run build

# 4. 验证安装
node dist/verify.js
```

### 安装 Redis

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
# 使用 WSL2 或从 https://redis.io/download 下载
```

**Docker:**
```bash
docker run -d -p 6379:6379 redis:alpine
```

---

## 配置

### 环境变量

在项目根目录创建 `.env` 文件：

```env
# 数据库配置
DB_PATH=./output/zread-gitminer.db    # SQLite 数据库路径
DB_WAL=true                          # 启用预写日志

# Redis 配置
REDIS_HOST=localhost                 # Redis 服务器主机
REDIS_PORT=6379                      # Redis 服务器端口
REDIS_PASSWORD=                      # Redis 密码（如果需要）

# 爬虫配置
SCRAPER_USER_AGENT=ZRead-GitMiner/0.1.0  # 请求的用户代理
SCRAPER_TIMEOUT=30000                     # 请求超时时间（毫秒）
SCRAPER_MAX_RETRIES=3                     # 最大重试次数
SCRAPER_HEADLESS=true                     # 无头模式运行浏览器
SCRAPER_LANGUAGE=zh                       # 语言：'en'（英文）或 'zh'（中文）

# 队列配置
QUEUE_CONCURRENCY=5                  # 并发作业数
QUEUE_MAX_JOBS=100                   # 队列中的最大作业数

# RAG 配置
RAG_CHUNK_SIZE=800                   # 文本块大小（字符）
RAG_CHUNK_OVERLAP=200                # 块之间的重叠

# 日志配置
LOG_LEVEL=info                       # 日志级别（debug, info, warn, error）
```

### 配置选项说明

| 选项 | 描述 | 默认值 | 推荐值 |
|------|------|--------|--------|
| `DB_PATH` | SQLite 数据库文件位置 | `./output/zread-gitminer.db` | 生产环境使用绝对路径 |
| `DB_WAL` | 启用 WAL 模式以提高并发性 | `true` | 保持启用 |
| `REDIS_HOST` | Redis 服务器主机名 | `localhost` | 生产环境使用 Redis 集群 |
| `SCRAPER_TIMEOUT` | 等待页面加载的最长时间 | `30000` | 慢速网络可增加 |
| `SCRAPER_HEADLESS` | 无 GUI 运行浏览器 | `true` | 调试时设为 `false` |
| `SCRAPER_LANGUAGE` | 内容语言 | `en` | `en` 为英文，`zh` 为中文 |
| `QUEUE_CONCURRENCY` | 并行作业处理数 | `5` | 根据 CPU/内存调整 |
| `RAG_CHUNK_SIZE` | RAG 文本块大小 | `800` | 大多数模型为 500-1000 |
| `RAG_CHUNK_OVERLAP` | 保留上下文的重叠 | `200` | 块大小的 20-30% |

---

## 语言配置

ZRead-GitMiner 支持多语言内容抓取。通过在 `.env` 文件中设置 `SCRAPER_LANGUAGE` 环境变量来配置语言。

### 支持的语言

**英文（默认）：**
```env
SCRAPER_LANGUAGE=en
```

**中文：**
```env
SCRAPER_LANGUAGE=zh
```

### 工作原理

当您设置语言时，爬虫会自动：
- 设置浏览器语言环境（英文为 `en-US`，中文为 `zh-CN`）
- 发送适当的 `Accept-Language` HTTP 头
- 从 zread.ai 获取指定语言的内容

### 使用示例

**抓取英文内容：**
```bash
# 在 .env 中设置
SCRAPER_LANGUAGE=en

# 运行爬虫
npm run cli ingest https://github.com/facebook/react
```

**抓取中文内容：**
```bash
# 在 .env 中设置
SCRAPER_LANGUAGE=zh

# 运行爬虫
npm run cli ingest https://github.com/ant-design/ant-design
```

### 特定语言的项目

某些项目在特定语言中有更好的文档：

**英文更佳：**
- React、Vue.js、Angular
- Node.js、Express、Next.js
- TensorFlow、PyTorch

**中文更佳：**
- Ant Design、Element Plus
- Vue Element Admin
- Taro、uni-app

---

## 使用方法

### CLI 使用

CLI 提供 14 个命令来管理项目：

#### 1. 抓取单个项目

抓取并存储单个 GitHub 项目：

```bash
npm run cli ingest <github-url>

# 示例
npm run cli ingest https://github.com/facebook/react
```

**输出：**
```
Ingesting project: https://github.com/facebook/react
✓ Project ingested successfully: proj_abc123xyz
```

#### 2. 批量抓取多个项目

从文件处理多个项目：

```bash
npm run cli batch <file-path>

# 示例
npm run cli batch ./urls.txt
```

**文件格式 (`urls.txt`)：**
```
https://github.com/facebook/react
https://github.com/microsoft/vscode
https://github.com/vercel/next.js
# 支持注释
https://github.com/nodejs/node
```

**输出：**
```
Queueing 4 projects for ingestion...
✓ 4 jobs queued successfully
Job IDs: job_abc123, job_def456, job_ghi789, ...
```

#### 3. 列出项目

查看所有已抓取的项目：

```bash
npm run cli list [选项]

# 选项：
#   -l, --limit <number>   最大项目数（默认：10）
#   -o, --offset <number>  分页偏移量（默认：0）

# 示例
npm run cli list
npm run cli list --limit 20
npm run cli list --limit 10 --offset 10
```

**输出：**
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

#### 4. 获取项目详情

检索项目的详细信息：

```bash
npm run cli get <id-or-url>

# 示例
npm run cli get proj_abc123xyz
npm run cli get https://github.com/facebook/react
```

**输出：**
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

#### 5. 获取项目摘要

仅获取项目的摘要信息（不显示完整详情）：

```bash
npm run cli summary <id-or-url>

# 示例
npm run cli summary proj_abc123xyz
npm run cli summary https://github.com/facebook/react
```

**输出：**
```
React is a JavaScript library for building user interfaces. It lets you compose complex UIs from small and isolated pieces of code called "components".
```

**注意：** 如果项目不存在或没有摘要，将显示：
```
Project not found or summary not available
```

#### 6. 删除项目

删除项目及其关联数据：

```bash
npm run cli delete <project-id>

# 示例
npm run cli delete proj_abc123xyz
```

**输出：**
```
✓ Project deleted: proj_abc123xyz
```

#### 7. 检查作业状态

监控排队作业的状态：

```bash
npm run cli job-status <job-id>

# 示例
npm run cli job-status job_abc123
```

**可能的状态：**
- `waiting` - 作业已排队
- `active` - 作业正在处理
- `completed` - 作业成功完成
- `failed` - 作业遇到错误

#### 8. 显示队列统计信息

查看任务队列的综合统计信息：

```bash
npm run cli queue-stats
```

**输出：**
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

**使用场景：**
- 监控队列健康状况和任务处理情况
- 检查任务是否正在被处理
- 识别瓶颈（等待任务过多）
- 跟踪成功率和失败率
- 在问题变严重之前及时发现

**健康指标：**
- ✅ **优秀**：无失败，所有任务成功完成
- ✓ **良好**：正常运行，失败率可接受（<10%）
- ⚠️ **警告**：失败率过高（>10%）或等待任务过多（>100）

#### 9. 列出失败的作业

查看所有失败的作业：

```bash
npm run cli failed-jobs
```

**输出：**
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

**使用场景：**
- 识别哪些项目抓取失败
- 了解失败原因
- 监控作业重试次数
- 排查抓取问题

#### 10. 重试失败的作业

重试队列中所有失败的作业：

```bash
npm run cli retry-failed
```

**输出：**
```
Found 3 failed job(s). Retrying...

✓ Successfully retried 3 job(s)
```

**使用场景：**
- 从临时网络问题中恢复
- 修复配置问题后重试
- 系统维护后恢复处理
- 自动处理瞬态错误

**注意：** 作业将使用相同的配置重试。如果作业持续失败，请先使用 `failed-jobs` 命令检查失败原因。

#### 11. 准备 RAG 工件

生成文本块并准备向量嵌入：

```bash
npm run cli prepare-rag [project-id]

# 示例
npm run cli prepare-rag proj_abc123xyz    # 单个项目
npm run cli prepare-rag                   # 所有项目
```

**输出：**
```
Preparing RAG artifacts for project: proj_abc123xyz
✓ RAG artifacts prepared
```

#### 12. 启动 Worker 进程

运行后台 worker 处理排队的作业：

```bash
npm run worker
```

**输出：**
```
Worker started, processing jobs...
[INFO] Processing job: job_abc123
[INFO] Job completed: job_abc123
```

#### 13. 导出项目 Markdown

将单个项目的 markdown 导出到文件：

```bash
npm run cli -- export <项目ID或URL> [--output <路径>]

# 示例
npm run cli -- export proj_abc123xyz
npm run cli -- export https://github.com/facebook/react --output ./react.md
```

**输出：**
```
Exporting project: https://github.com/facebook/react
✓ Exported to: facebook-react.md
```

**文件格式：**
```markdown
---
title: React
github_url: https://github.com/facebook/react
zread_url: https://zread.ai/facebook/react
scraped_at: 2024-01-15T10:30:00.000Z
updated_at: 2024-01-15T10:30:00.000Z
---

# React

[项目 markdown 内容...]
```

#### 11. 导出所有项目

将所有项目导出到目录：

```bash
npm run cli -- export-all [--output-dir <目录>]

# 示例
npm run cli -- export-all
npm run cli -- export-all --output-dir ./my-exports
```

**输出：**
```
Exporting all projects to: ./exports

✓ Export completed:
  - Succeeded: 10
  - Failed: 0
```

#### 12. 批量导出多个项目

批量导出指定项目：

```bash
npm run cli -- export-batch [ids...] [--file <路径>] [--output-dir <目录>]

# 示例 - 通过 ID
npm run cli -- export-batch proj_abc123 proj_def456 --output-dir ./exports

# 示例 - 从文件
npm run cli -- export-batch --file ./project-ids.txt --output-dir ./exports
```

**文件格式 (`project-ids.txt`)：**
```
proj_abc123xyz
https://github.com/facebook/react
proj_def456uvw
# 支持注释
https://github.com/vuejs/vue
```

**输出：**
```
Exporting 4 projects to: ./exports

✓ Export completed:
  - Succeeded: 3
  - Failed: 1

Failed exports:
  ✗ proj_invalid: Project not found
```

---

### SDK 使用

在你的 Node.js 应用程序中以编程方式使用 ZRead-GitMiner：

#### 基本设置

```typescript
import { createSDK } from 'zread-gitminer';

// 创建 SDK 实例
const sdk = createSDK();

// 完成后始终关闭
try {
  // 你的代码
} finally {
  await sdk.close();
}
```

#### 单个项目抓取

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

#### 批量抓取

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
  
  // 监控作业状态
  for (const jobId of jobIds) {
    const status = await sdk.getJobStatus(jobId);
    console.log(`Job ${jobId}: ${status}`);
  }
} finally {
  await sdk.close();
}
```

#### 查询项目

```typescript
import { createSDK } from 'zread-gitminer';

const sdk = createSDK();

try {
  // 分页列出项目
  const projects = await sdk.listProjects({
    limit: 10,
    offset: 0,
  });
  
  for (const project of projects) {
    console.log(`${project.title} - ${project.githubUrl}`);
  }
  
  // 获取特定项目
  const project = await sdk.getProject('proj_abc123xyz');
  console.log('Project:', project);
  
  // 通过 URL 获取项目
  const projectByUrl = await sdk.getProjectByUrl(
    'https://github.com/facebook/react'
  );
  console.log('Project:', projectByUrl);
} finally {
  await sdk.close();
}
```

#### 搜索相似项目

```typescript
import { createSDK } from 'zread-gitminer';

const sdk = createSDK();

try {
  // 假设你有一个嵌入向量
  const embedding = new Float32Array(1536); // 你的嵌入
  
  const results = await sdk.searchSimilar(embedding, 5);
  
  for (const result of results) {
    console.log(`${result.project.title} - Score: ${result.score}`);
  }
} finally {
  await sdk.close();
}
```

#### 准备 RAG 工件

```typescript
import { createSDK } from 'zread-gitminer';

const sdk = createSDK();

try {
  // 为单个项目准备
  await sdk.prepareRagArtifacts('proj_abc123xyz');
  
  // 或为所有项目准备
  await sdk.prepareAllRagArtifacts();
  
  console.log('RAG artifacts ready');
} finally {
  await sdk.close();
}
```

#### 删除项目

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

### Worker 进程

Worker 进程处理后台作业：

#### 启动 Worker

```bash
npm run worker
```

#### Worker 行为

- 连接到 Redis 队列
- 使用配置的并发数处理作业
- 自动重试失败的作业
- 记录所有操作

#### 运行多个 Worker

对于高吞吐量场景，运行多个 worker：

```bash
# 终端 1
npm run worker

# 终端 2
npm run worker

# 终端 3
npm run worker
```

#### Worker 配置

在 `.env` 中调整并发数：

```env
QUEUE_CONCURRENCY=5  # 每个 worker 的作业数
```

**总吞吐量 = QUEUE_CONCURRENCY × Worker 数量**

---

## 常见工作流程

### 工作流程 1：单个项目分析

```bash
# 1. 抓取项目
npm run cli ingest https://github.com/facebook/react

# 2. 查看项目详情
npm run cli get https://github.com/facebook/react

# 3. 准备 RAG
npm run cli prepare-rag proj_abc123xyz

# 4. 查询数据（通过 SDK）
```

### 工作流程 2：批量处理

```bash
# 1. 创建 URL 列表
cat > projects.txt << EOF
https://github.com/facebook/react
https://github.com/microsoft/vscode
https://github.com/vercel/next.js
https://github.com/nodejs/node
EOF

# 2. 排队所有项目
npm run cli batch projects.txt

# 3. 启动 worker 处理
npm run worker

# 4. 监控进度
npm run cli list
```

### 工作流程 3：持续监控

```typescript
import { createSDK } from 'zread-gitminer';

const sdk = createSDK();

async function monitorProjects() {
  const urls = [
    'https://github.com/facebook/react',
    'https://github.com/microsoft/vscode',
  ];
  
  // 抓取项目
  const jobIds = await sdk.ingestBatch(urls);
  
  // 轮询直到完成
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

### 工作流程 4：RAG 集成

```typescript
import { createSDK } from 'zread-gitminer';
import OpenAI from 'openai';

const sdk = createSDK();
const openai = new OpenAI();

async function prepareForRAG() {
  // 1. 抓取项目
  const projectId = await sdk.ingestProject(
    'https://github.com/facebook/react'
  );
  
  // 2. 准备块
  await sdk.prepareRagArtifacts(projectId);
  
  // 3. 获取块
  const project = await sdk.getProject(projectId);
  const chunks = project.chunks; // 文本块数组
  
  // 4. 生成嵌入
  for (const chunk of chunks) {
    const response = await openai.embeddings.create({
      model: 'text-embedding-3-small',
      input: chunk.content,
    });
    
    const embedding = response.data[0].embedding;
    
    // 5. 存储嵌入
    await sdk.storeEmbedding(chunk.id, embedding);
  }
  
  console.log('RAG preparation complete!');
  await sdk.close();
}

prepareForRAG();
```

---

## 高级功能

### 自定义配置

以编程方式覆盖默认配置：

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

### 错误处理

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

### 日志记录

访问结构化日志：

```typescript
import { createLogger } from 'zread-gitminer';

const logger = createLogger('my-app');

logger.info('Starting ingestion', { url: 'https://github.com/...' });
logger.error('Ingestion failed', { error: 'Timeout' });
logger.debug('Processing chunk', { chunkId: 'chunk_123' });
```

### 数据库访问

直接数据库访问用于高级查询：

```typescript
import { getDatabase } from 'zread-gitminer';
import { eq } from 'drizzle-orm';

const db = getDatabase();

// 自定义查询
const projects = await db
  .select()
  .from(projectsTable)
  .where(eq(projectsTable.language, 'TypeScript'))
  .limit(10);

console.log('TypeScript projects:', projects);
```

---

## 故障排除

### 常见问题

#### 1. Redis 连接失败

**错误：**
```
Error: connect ECONNREFUSED 127.0.0.1:6379
```

**解决方案：**
```bash
# 检查 Redis 是否运行
redis-cli ping

# 如果未运行，启动 Redis
brew services start redis  # macOS
sudo systemctl start redis # Linux
```

#### 2. Playwright 浏览器未找到

**错误：**
```
Error: Executable doesn't exist at /path/to/browser
```

**解决方案：**
```bash
# 安装 Playwright 浏览器
npx playwright install
```

#### 3. 数据库锁定

**错误：**
```
Error: SQLITE_BUSY: database is locked
```

**解决方案：**
- 确保启用 WAL 模式（`DB_WAL=true`）
- 正确关闭所有连接
- 降低并发数

#### 4. 抓取超时

**错误：**
```
ScraperError: Request timeout after 30000ms
```

**解决方案：**
```env
# 在 .env 中增加超时时间
SCRAPER_TIMEOUT=60000
```

#### 5. 内存问题

**错误：**
```
JavaScript heap out of memory
```

**解决方案：**
```bash
# 增加 Node.js 内存限制
NODE_OPTIONS="--max-old-space-size=4096" npm run worker
```

### 调试模式

启用调试日志：

```env
LOG_LEVEL=debug
```

在非无头模式下运行爬虫：

```env
SCRAPER_HEADLESS=false
```

---

## 最佳实践

### 1. 资源管理

始终关闭 SDK 连接：

```typescript
const sdk = createSDK();
try {
  // 你的代码
} finally {
  await sdk.close(); // 始终关闭！
}
```

### 2. 错误处理

优雅地处理错误：

```typescript
try {
  await sdk.ingestProject(url);
} catch (error) {
  logger.error('Ingestion failed', { url, error });
  // 实现重试逻辑或告警
}
```

### 3. 速率限制

抓取时尊重速率限制：

```typescript
// 使用带延迟的批量处理
for (const url of urls) {
  await sdk.ingestProject(url);
  await new Promise(resolve => setTimeout(resolve, 1000)); // 1秒延迟
}
```

### 4. 监控

监控作业队列健康状况：

```typescript
async function monitorQueue() {
  const stats = await sdk.getQueueStats();
  console.log('Waiting:', stats.waiting);
  console.log('Active:', stats.active);
  console.log('Completed:', stats.completed);
  console.log('Failed:', stats.failed);
}
```

### 5. 数据验证

抓取前验证 URL：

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

### 6. 块大小优化

根据你的嵌入模型调整块大小：

| 模型 | 推荐块大小 | 重叠 |
|------|-----------|------|
| OpenAI text-embedding-3-small | 800-1000 | 200-250 |
| OpenAI text-embedding-3-large | 1000-1500 | 250-300 |
| Cohere embed-english-v3.0 | 500-800 | 100-200 |
| 自定义模型 | 测试并优化 | 大小的 20-30% |

### 7. 生产部署

**使用特定环境的配置：**

```bash
# 开发环境
NODE_ENV=development npm run worker

# 生产环境
NODE_ENV=production npm run worker
```

**使用进程管理器：**

```bash
# PM2
pm2 start dist/bin/worker.js --name zread-worker -i 4

# Docker
docker-compose up -d
```

**监控日志：**

```bash
# 结构化 JSON 日志便于解析
tail -f logs/app.log | jq .
```

---

## 性能提示

### 1. 优化并发数

```env
# 在吞吐量和资源使用之间取得平衡
QUEUE_CONCURRENCY=5  # 从这里开始
```

### 2. 使用多个 Worker

```bash
# 运行 4 个 worker 以获得 4 倍吞吐量
pm2 start dist/bin/worker.js -i 4
```

### 3. 启用 WAL 模式

```env
# SQLite 更好的并发性
DB_WAL=true
```

### 4. 批量操作

```typescript
// 更好：批量插入
await sdk.ingestBatch(urls);

// 较差：单独插入
for (const url of urls) {
  await sdk.ingestProject(url);
}
```

### 5. 连接池

```typescript
// 重用 SDK 实例
const sdk = createSDK();

for (const url of urls) {
  await sdk.ingestProject(url);
}

await sdk.close(); // 最后关闭一次
```

---

## 下一步

- **与你的 RAG 系统集成**：使用 SDK 将数据输入到你的向量数据库
- **自动化监控**：设置 cron 作业定期重新抓取项目
- **水平扩展**：在多个服务器上部署多个 worker
- **添加自定义处理器**：使用自定义 markdown 处理器扩展系统
- **构建仪表板**：创建用于管理项目的 Web UI

---

## 支持

如有问题、疑问或贡献：

- **GitHub Issues**：报告错误和请求功能
- **文档**：查看 [README.md](./README.md) 了解架构详情
- **示例**：查看 `examples/` 目录获取代码示例

---

**祝抓取愉快！🚀**
