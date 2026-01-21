# ZRead-GitMiner 架构文档

## 目录

1. [项目概览](#project-overview)
2. [六边形架构](#hexagonal-architecture)
3. [层级结构](#layer-structure)
4. [目录结构](#directory-structure)
5. [数据流](#data-flow)
6. [关键组件](#key-components)
7. [设计模式](#design-patterns)
8. [技术栈](#technology-stack)
9. [初学者指南：学习路径](#for-beginners-learning-path)
10. [常见任务](#common-tasks)
11. [已知局限性](#known-limitations)
12. [未来增强](#future-enhancements)

---

## <a id="project-overview"></a>项目概览

**ZRead-GitMiner** 是一个生产就绪的 TypeScript 应用程序，用于从 zread.ai 抓取 GitHub 项目概览，将其转换为标准化的 Markdown 格式，并为 RAG（检索增强生成）应用程序准备数据。

### 核心功能

- **网页抓取**: 使用 Playwright 从 zread.ai 提取项目数据
- **多语言支持**: 支持抓取英文或中文内容
- **Markdown 标准化**: 将 HTML 转换为整洁、结构化的 Markdown
- **数据持久化**: 使用 SQLite 存储项目，支持向量搜索功能
- **任务队列**: 通过 BullMQ + Redis 处理单个或批量操作
- **RAG 准备**: 对文本进行分块并为向量嵌入做准备
- **导出功能**: 将项目导出为 Markdown 文件
- **CLI 接口**: 提供 11 个命令以进行完整的项目管理

### 为什么选择此架构？

本项目遵循 **六边形架构**（也称为端口和适配器模式），旨在实现：

1. **可测试性**: 核心业务逻辑可以在没有基础设施依赖的情况下进行测试
2. **灵活性**: 易于替换实现（例如：SQLite → PostgreSQL，Playwright → Puppeteer）
3. **可维护性**: 清晰的边界防止层与层之间的紧密耦合
4. **可扩展性**: 如果需要，模块可以提取为微服务

---

## <a id="hexagonal-architecture"></a>六边形架构

### 什么是六边形架构？

六边形架构由 Alistair Cockburn 提出，是一种将核心业务逻辑与外部关注点（数据库、Web 框架、UI 等）隔离的模式。

**关键原则：**

- **核心领域 (Core Domain)** 位于中心，包含业务逻辑
- **端口 (Ports)** 是定义核心如何与外部世界交互的接口
- **适配器 (Adapters)** 是将端口连接到外部系统的实现
- **依赖方向**: 基础设施依赖于核心，绝反之亦然

### 视觉表示

```
┌─────────────────────────────────────────────────────────┐
│                     API 层 (CLI/SDK)                    │
│                                                         │
│  ┌───────────────────────────────────────────────────┐ │
│  │                核心领域层 (Core Domain)            │ │
│  │  ┌─────────────────────────────────────────────┐  │ │
│  │  │         用例 (应用逻辑 Use Cases)           │  │ │
│  │  │  - IngestProjectOverview                    │  │ │
│  │  │  - PrepareRagArtifacts                      │  │ │
│  │  │  - ExportProjectMarkdown                    │  │ │
│  │  └─────────────────────────────────────────────┘  │ │
│  │  ┌─────────────────────────────────────────────┐  │ │
│  │  │         实体 (领域模型 Entities)            │  │ │
│  │  │  - ProjectOverview                          │  │ │
│  │  │  - TextChunk                                │  │ │
│  │  └─────────────────────────────────────────────┘  │ │
│  │  ┌─────────────────────────────────────────────┐  │ │
│  │  │         端口 (接口 Ports)                   │  │ │
│  │  │  - IScraperPort                             │  │ │
│  │  │  - IProjectRepository                       │  │ │
│  │  │  - IQueuePort                               │  │ │
│  │  │  - IChunkerPort                             │  │ │
│  │  └─────────────────────────────────────────────┘  │ │
│  └───────────────────────────────────────────────────┘ │
│                                                         │
├─────────────────────────────────────────────────────────┤
│              基础设施层 (适配器 Infrastructure)         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │
│  │    爬虫      │  │    仓库      │  │    队列      │ │
│  │   适配器     │  │   适配器     │  │   适配器     │ │
│  │ (Playwright) │  │   (SQLite)   │  │  (BullMQ)    │ │
│  └──────────────┘  └──────────────┘  └──────────────┘ │
└─────────────────────────────────────────────────────────┘
```

### 依赖流

```
CLI → SDK → 用例 (Use Case) → 端口 (Interface) → 适配器 (Implementation)
                ↓
            实体 (Domain Model)
                ↓
            仓库 (Repository) → 数据库 (Database)
```

**重要**: 箭头指向依赖方向。核心层从不依赖于基础设施层。

---

## <a id="layer-structure"></a>层级结构

### 1. 核心层 (`src/core/`)

应用程序的核心，包含纯业务逻辑，零基础设施依赖。

#### 实体 (`src/core/entities/`)

代表业务概念的领域模型：

- **ProjectOverview**: 代表带有元数据的 GitHub 项目
- **TextChunk**: 代表用于 RAG 处理的文本块

#### 用例 (`src/core/usecases/`)

特定于应用程序的业务逻辑：

- **IngestProjectOverview**: 编排项目抓取和存储
- **PrepareRagArtifacts**: 准备用于向量嵌入的文本块
- **ExportProjectMarkdown**: 将项目导出为 Markdown 文件

#### 端口 (`src/core/ports/`)

定义外部依赖契约的接口：

- **ScraperPort**: 网页抓取抽象
- **ProjectRepository**: 数据持久化抽象
- **QueuePort**: 任务队列抽象
- **ChunkerPort**: 文本分块抽象
- **VectorIndexPort**: 向量索引抽象
- **MarkdownPort**: Markdown 处理抽象

### 2. 基础设施层 (`src/infra/`)

端口的具体实现，连接到外部系统。

#### 持久化 (`src/infra/persistence/`)

- **ProjectRepositoryImpl**: ProjectRepository 的 SQLite 实现
- **ChunkRepository**: 存储文本块
- **VectorIndexImpl**: 使用 sqlite-vec 进行向量搜索
- **Migrations**: SQL 架构定义

#### 爬虫 (`src/infra/scraper/`)

- **CrawleeScraperAdapter**: 基于 Playwright 的网页爬虫

#### 队列 (`src/infra/queue/`)

- **BullMQAdapter**: 基于 Redis 的任务队列
- **Worker**: 后台作业处理器

#### Markdown (`src/infra/markdown/`)

- **TurndownAdapter**: HTML 到 Markdown 的转换
- **RemarkProcessor**: Markdown 标准化

#### 分块器 (`src/infra/chunker/`)

- **SimpleChunker**: 带有滑动窗口的文本分割

#### 日志 (`src/infra/logging/`)

- **Logger**: 结构化 JSON 日志

### 3. 平台层 (`src/platforms/`)

外部服务的特定平台逻辑：

- **zread**: zread.ai 特定的 HTML 解析和数据提取

### 4. API 层 (`src/api/`)

供外部消费的公共接口：

- **SDK**: 用于程序化访问的强类型 TypeScript SDK

### 5. 组合层 (`src/composition/`)

依赖注入和装配：

- **container.ts**: 创建并连接所有组件（组合根 Composition Root）

### 6. 配置层 (`src/config/`)

应用程序配置管理：

- **index.ts**: 加载并验证环境变量

### 7. CLI 层 (`src/bin/`)

命令行接口：

- **cli.ts**: 11 个 CLI 命令
- **init-db.ts**: 数据库初始化脚本
- **worker.ts**: 后台工作进程

---

## <a id="directory-structure"></a>目录结构

```
/
├── core/                           # 核心领域层（业务逻辑）
│   ├── entities/                   # 领域模型
│   │   ├── ProjectOverview.ts      # 项目实体
│   │   └── TextChunk.ts            # 文本块实体
│   ├── ports/                      # 接口定义（契约）
│   │   ├── ScraperPort.ts          # 网页抓取接口
│   │   ├── RepositoryPort.ts       # 数据持久化接口
│   │   ├── QueuePort.ts            # 任务队列接口
│   │   ├── ChunkerPort.ts          # 文本分块接口
│   │   ├── VectorIndexPort.ts      # 向量索引接口
│   │   └── MarkdownPort.ts         # Markdown 处理接口
│   ├── usecases/                   # 业务逻辑编排
│   │   ├── IngestProjectOverview.ts    # 项目抓取用例
│   │   ├── PrepareRagArtifacts.ts      # RAG 准备用例
│   │   └── ExportProjectMarkdown.ts    # 导出用例
│   └── errors/                     # 自定义错误分类
│       └── AppError.ts             # 基础错误类
├── platforms/                      # 外部平台集成
│   └── zread/                      # zread.ai 特定逻辑
│       └── parser.ts               # zread.ai 的 HTML 解析
├── infra/                          # 基础设施实现
│   ├── persistence/                # 数据持久化
│   │   ├── sqlite/                 # SQLite 连接
│   │   ├── repositories/           # 仓库实现
│   │   │   ├── ProjectRepositoryImpl.ts
│   │   │   └── ChunkRepository.ts
│   │   ├── vector/                 # 向量搜索
│   │   │   └── VectorIndexImpl.ts
│   │   └── migrations/             # SQL 迁移
│   │       └── 0001_init.sql
│   ├── queue/                      # 任务队列
│   │   └── bullmq/                 # BullMQ 实现
│   │       ├── BullMQAdapter.ts
│   │       └── Worker.ts
│   ├── scraper/                    # 网页抓取
│   │   └── crawlee/                # Crawlee 适配器
│   │       └── CrawleeScraperAdapter.ts
│   ├── markdown/                   # Markdown 处理
│   │   ├── turndown/               # HTML 转 Markdown
│   │   │   └── TurndownAdapter.ts
│   │   └── remark/                 # Markdown 标准化
│   │       └── RemarkProcessor.ts
│   ├── chunker/                    # 文本分块
│   │   └── SimpleChunker.ts
│   ├── embedding/                  # 向量嵌入（占位符）
│   │   └── OpenAIEmbeddingAdapter.ts
│   └── logging/                    # 结构化日志
│       └── logger.ts
├── api/                            # 公共 API 层
│   └── sdk/                        # 强类型 SDK
│       └── index.ts
├── bin/                            # CLI 入口点
│   ├── cli.ts                      # CLI 命令
│   ├── init-db.ts                  # 数据库初始化
│   └── worker.ts                   # 后台 Worker
├── composition/                    # 依赖注入
│   └── container.ts                # DI 容器（组合根）
└── config/                         # 配置管理
    └── index.ts                    # 配置加载器
```

---

## <a id="data-flow"></a>数据流

### 1. 项目摄入流程 (Project Ingestion Flow)

```
用户输入 (GitHub URL)
    ↓
CLI 命令 (ingest)
    ↓
SDK.ingestProject()
    ↓
IngestProjectOverview 用例
    ↓
┌─────────────────────────────────────┐
│ 1. 生成项目 ID (SHA-256)           │
│ 2. 检查是否存在 (幂等性)           │
│ 3. 通过 ScraperPort 抓取           │
│ 4. 转换 HTML 为 Markdown           │
│ 5. 计算内容校验和                  │
│ 6. 保存到 ProjectRepository        │
│ 7. 通过 ChunkerPort 分块           │
│ 8. (未来) 生成嵌入向量             │
└─────────────────────────────────────┘
    ↓
成功响应 (项目 ID)
```

### 2. 导出流程 (Export Flow)

```
用户输入 (export 命令)
    ↓
CLI 命令 (export)
    ↓
SDK.exportProject()
    ↓
ExportProjectMarkdown 用例
    ↓
┌─────────────────────────────────────┐
│ 1. 解析项目 ID 或 URL              │
│ 2. 从 ProjectRepository 获取       │
│ 3. 确定输出路径                    │
│ 4. 处理文件名冲突                  │
│ 5. 生成 Frontmatter 元数据         │
│ 6. 写入文件系统                    │
└─────────────────────────────────────┘
    ↓
成功响应 (文件路径)
```

### 3. 批量处理流程 (Batch Processing Flow)

```
用户输入 (batch 命令 + 文件)
    ↓
CLI 命令 (batch)
    ↓
SDK.ingestBatch()
    ↓
QueuePort.addBulk()
    ↓
BullMQ 队列 (Redis)
    ↓
Worker 进程
    ↓
对每个作业:
    ↓
IngestProjectOverview 用例
    ↓
ProjectRepository.save()
    ↓
作业完成 / 失败
```

---

## <a id="key-components"></a>关键组件

### 用例 (业务逻辑)

#### IngestProjectOverview

**目的**: 抓取并存储 GitHub 项目数据

**依赖**:
- ScraperPort (网页抓取)
- MarkdownPort (HTML 转换)
- ProjectRepository (数据存储)
- ChunkerPort (文本分割)
- VectorIndexPort (向量索引 - 已禁用)

**主要特性**:
- 幂等性: 相同的 URL 总是生成相同的项目 ID (SHA-256 哈希)
- 重复检测: 检查项目是否已存在
- 内容校验和: 检测内容变更
- 自动分块: 为 RAG 准备文本

**流程**:
1. 从 URL 生成确定性的项目 ID
2. 检查项目是否已存在 (如果是则提前返回)
3. 使用 Playwright 抓取项目页面
4. 将原始 HTML 转换为标准化的 Markdown
5. 计算内容校验和 (SHA-256)
6. 构建带有元数据的项目实体
7. 保存到数据库
8. 对 Markdown 内容进行分块以用于 RAG

#### PrepareRagArtifacts

**目的**: 为 RAG 应用程序准备项目内容

**依赖**:
- ProjectRepository (数据检索)
- ChunkerPort (文本分割)
- VectorIndexPort (向量索引 - 已禁用)

**主要特性**:
- 单个或批量处理
- 错误隔离: 一个失败不会停止其他
- 带重叠的滑动窗口分块

**当前状态**:
- ✅ 文本分块工作正常
- ⏸️ 向量嵌入生成已禁用 (需要实现)
- ⏸️ 向量索引已禁用 (等待嵌入)

#### ExportProjectMarkdown

**目的**: 将项目导出为 Markdown 文件

**依赖**:
- ProjectRepository (数据检索)

**主要特性**:
- 智能路径检测 (文件 vs 目录)
- 自动文件名生成 (`owner-repo.md`)
- 冲突解决 (添加 `_1`, `_2` 后缀)
- Frontmatter 元数据生成
- 批量导出支持

### 端口 (接口)

端口定义了应用程序需要**什么**，而不是**如何**实现。

#### ScraperPort

```typescript
interface ScraperPort {
  scrape(url: string): Promise<ScrapedData>;
  close(): Promise<void>;
}
```

**目的**: 抽象网页抓取功能

**当前实现**: CrawleeScraperAdapter (Playwright)

**替代实现**: Puppeteer, Cheerio, Axios + JSDOM

#### ProjectRepository

```typescript
interface ProjectRepository {
  save(project: ProjectOverview): Promise<void>;
  findById(id: string): Promise<ProjectOverview | null>;
  findByUrl(url: string): Promise<ProjectOverview | null>;
  list(options: ListOptions): Promise<ProjectOverview[]>;
  delete(id: string): Promise<void>;
}
```

**目的**: 抽象数据持久化

**当前实现**: ProjectRepositoryImpl (SQLite)

**替代实现**: PostgreSQL, MongoDB, MySQL

#### QueuePort

```typescript
interface QueuePort {
  add(jobName: string, data: unknown): Promise<string>;
  addBulk(jobs: JobData[]): Promise<string[]>;
  close(): Promise<void>;
}
```

**目的**: 抽象任务队列操作

**当前实现**: BullMQAdapter (Redis)

**替代实现**: RabbitMQ, AWS SQS, Kafka

### 适配器 (实现)

适配器实现端口，连接到真实的外部系统。

#### CrawleeScraperAdapter

**技术**: Playwright + Crawlee

**特性**:
- 无头浏览器自动化
- 多语言支持 (en/zh)
- 可配置的超时和重试
- 用户代理 (User Agent) 自定义

**配置**:
```env
SCRAPER_LANGUAGE=en          # 或 'zh'
SCRAPER_HEADLESS=true
SCRAPER_TIMEOUT=30000
SCRAPER_MAX_RETRIES=3
```

#### ProjectRepositoryImpl

**技术**: better-sqlite3

**特性**:
- 同步 API (简化错误处理)
- WAL 模式以获得更好的并发性
- 全文搜索支持
- 向量扩展 (sqlite-vec)

**Schema**:
```sql
CREATE TABLE projects (
  id TEXT PRIMARY KEY,
  github_url TEXT UNIQUE NOT NULL,
  zread_url TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  raw_html TEXT NOT NULL,
  markdown TEXT NOT NULL,
  metadata TEXT,
  content_checksum TEXT NOT NULL,
  scraped_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

#### BullMQAdapter

**技术**: BullMQ + Redis

**特性**:
- 作业持久化
- 重试逻辑
- 作业优先级
- 进度跟踪
- 并发控制

**配置**:
```env
REDIS_HOST=localhost
REDIS_PORT=6379
QUEUE_CONCURRENCY=5
```

---

## <a id="design-patterns"></a>设计模式

### 1. 六边形架构 (端口与适配器)

**目的**: 将业务逻辑与基础设施隔离

**实现**:
- 核心定义端口 (接口)
- 基础设施提供适配器 (实现)
- 组合根将它们连接在一起

**好处**:
- 易于测试 (Mock 端口)
- 易于替换实现
- 清晰的关注点分离

### 2. 依赖注入 (Dependency Injection)

**目的**: 组件之间的松耦合

**实现**:
- 基于构造函数的注入
- 单一组合根 (`container.ts`)
- 无服务定位器模式

**示例**:
```typescript
// 用例依赖于接口，而不是实现
class IngestProjectOverview {
  constructor(
    private scraper: ScraperPort,        // 接口
    private repository: ProjectRepository // 接口
  ) {}
}

// 容器注入具体实现
const useCase = new IngestProjectOverview(
  new CrawleeScraperAdapter(),    // 具体类
  new ProjectRepositoryImpl()     // 具体类
);
```

### 3. 仓储模式 (Repository Pattern)

**目的**: 抽象数据访问逻辑

**实现**:
- 核心层中的 Repository 接口
- 基础设施层中的实现
- 向业务逻辑隐藏数据库细节

**好处**:
- 易于切换数据库
- 无需真实数据库即可测试
- 一致的数据访问 API

### 4. 适配器模式 (Adapter Pattern)

**目的**: 将一个接口转换为另一个接口

**实现**:
- 每个外部系统都有一个适配器
- 适配器实现端口接口
- 适配器是可替换的

**示例**:
```typescript
// 端口 (接口)
interface ScraperPort {
  scrape(url: string): Promise<ScrapedData>;
}

// 适配器 (实现)
class CrawleeScraperAdapter implements ScraperPort {
  async scrape(url: string): Promise<ScrapedData> {
    // Playwright 特定的实现
  }
}
```

### 5. 策略模式 (Strategy Pattern)

**目的**: 在运行时选择算法

**实现**:
- 不同的抓取策略 (Playwright, Cheerio)
- 不同的存储策略 (SQLite, PostgreSQL)
- 通过依赖注入配置

### 6. 幂等性模式 (Idempotency Pattern)

**目的**: 安全重试和防止重复

**实现**:
- 确定性 ID (URL 的 SHA-256)
- 内容校验和
- 处理前的重复检测

**好处**:
- 失败操作的安全重试
- 无重复数据
- 可预测的行为

---

## <a id="technology-stack"></a>技术栈

### 运行时 & 语言

| 技术 | 版本 | 目的 |
|------------|---------|---------|
| **Node.js** | 18+ | 具有 ESM 支持的 JavaScript 运行时 |
| **TypeScript** | 5.x | 具有严格模式的类型安全 JavaScript |

### 网页抓取

| 技术 | 目的 |
|------------|---------|
| **Playwright** | 无头浏览器自动化 |
| **Crawlee** | 网页抓取框架 |
| **Cheerio** | HTML 解析 (通过 Crawlee) |

### 数据处理

| 技术 | 目的 |
|------------|---------|
| **Turndown** | HTML 到 Markdown 转换 |
| **Remark** | Markdown 处理和标准化 |

### 数据持久化

| 技术 | 目的 |
|------------|---------|
| **better-sqlite3** | 嵌入式 SQL 数据库 |
| **sqlite-vec** | 向量相似度搜索扩展 |

### 任务队列

| 技术 | 目的 |
|------------|---------|
| **BullMQ** | 作业队列和 Worker 管理 |
| **Redis** | 队列后端和作业存储 |

### CLI & 工具

| 技术 | 目的 |
|------------|---------|
| **Commander.js** | CLI 框架 |
| **dotenv** | 环境变量管理 |
| **Zod** | 运行时类型验证 |

### 测试

| 技术 | 目的 |
|------------|---------|
| **Vitest** | 单元和集成测试 |

---

## <a id="for-beginners-learning-path"></a>初学者指南：学习路径

### 步骤 1: 理解问题领域

**从这里开始**: 阅读 `README.md` 以了解应用程序的功能。

**关键问题**:
- 什么是 zread.ai？
- 为什么要抓取 GitHub 项目概览？
- 什么是 RAG（检索增强生成）？

### 步骤 2: 探索用例 (业务逻辑)

**首先阅读这些文件**:
1. `src/core/usecases/IngestProjectOverview.ts`
2. `src/core/usecases/ExportProjectMarkdown.ts`
3. `src/core/usecases/PrepareRagArtifacts.ts`

**寻找什么**:
- 每个用例做什么？
- 它需要什么依赖？
- 它如何编排工作流？

### 步骤 3: 理解端口 (接口)

**阅读这些文件**:
- `src/core/ports/ScraperPort.ts`
- `src/core/ports/RepositoryPort.ts`
- `src/core/ports/QueuePort.ts`

**关键概念**: 端口定义应用程序需要**什么**，而不是**如何**实现。

### 步骤 4: 探索适配器 (实现)

**阅读这些文件**:
- `src/infra/scraper/crawlee/CrawleeScraperAdapter.ts`
- `src/infra/persistence/repositories/ProjectRepositoryImpl.ts`
- `src/infra/queue/bullmq/BullMQAdapter.ts`

**寻找什么**:
- 适配器如何实现端口接口？
- 它使用什么外部库？
- 它如何处理错误？

### 步骤 5: 跟踪装配 (依赖注入)

**阅读此文件**: `src/composition/container.ts`

**寻找什么**:
- 适配器是如何创建的？
- 它们是如何注入到用例中的？
- 初始化顺序是什么？

### 步骤 6: 尝试 CLI

**运行这些命令**:
```bash
# 初始化数据库
npm run init-db

# 抓取一个项目
npm run cli ingest https://github.com/facebook/react

# 列出项目
npm run cli list

# 导出项目
npm run cli export https://github.com/facebook/react
```

**观察什么**:
- CLI 如何调用 SDK？
- SDK 如何调用用例？
- 用例如何调用适配器？

### 步骤 7: 跟踪代码执行

**选择一个简单的流程**: 导出项目

**跟踪路径**:
1. `src/bin/cli.ts` - CLI 命令处理程序
2. `src/api/sdk/index.ts` - SDK 方法
3. `src/core/usecases/ExportProjectMarkdown.ts` - 用例
4. `src/infra/persistence/repositories/ProjectRepositoryImpl.ts` - 仓库
5. 数据库查询

### 步骤 8: 添加一个简单的功能

**尝试这个**: 添加一个新的 CLI 命令来统计项目

**步骤**:
1. 向 `ProjectRepository` 接口 (端口) 添加方法
2. 在 `ProjectRepositoryImpl` (适配器) 中实现方法
3. 创建新的用例或添加到现有用例
4. 在 `src/bin/cli.ts` 中添加 CLI 命令
5. 在 `src/api/sdk/index.ts` 中添加 SDK 方法

### 步骤 9: 理解测试策略

**阅读测试文件** (如果有):
- 用例的单元测试 (Mock 端口)
- 适配器的集成测试 (真实依赖)
- CLI 命令的 E2E 测试

### 步骤 10: 学习设计模式

**需要理解的关键模式**:
- 六边形架构
- 依赖注入
- 仓储模式
- 适配器模式
- 幂等性模式

---

## <a id="common-tasks"></a>常见任务

### 添加新的爬虫

**场景**: 你想添加一个基于 Puppeteer 的爬虫

**步骤**:
1. 创建 `src/infra/scraper/puppeteer/PuppeteerScraperAdapter.ts`
2. 实现 `ScraperPort` 接口
3. 在 `src/composition/container.ts` 中注册:
   ```typescript
   const scraper = new PuppeteerScraperAdapter(config, logger);
   ```
4. 不需要更改用例！

### 添加新的存储后端

**场景**: 你想使用 PostgreSQL 代替 SQLite

**步骤**:
1. 创建 `src/infra/persistence/postgres/PostgresRepositoryImpl.ts`
2. 实现 `ProjectRepository` 接口
3. 在 `src/composition/container.ts` 中注册:
   ```typescript
   const projectRepository = new PostgresRepositoryImpl(pgClient, logger);
   ```
4. 不需要更改用例！

### 添加新的 CLI 命令

**场景**: 你想添加一个 "search" (搜索) 命令

**步骤**:
1. 向 `ProjectRepository` 接口添加搜索方法 (如果需要)
2. 在 `ProjectRepositoryImpl` 中实现
3. 在 `src/core/usecases/` 中创建或更新用例
4. 在 `src/bin/cli.ts` 中添加 CLI 命令:
   ```typescript
   program
     .command('search')
     .argument('<query>', 'Search query')
     .action(async (query: string) => {
       const sdk = createSDK();
       const results = await sdk.searchProjects(query);
       console.log(results);
       await sdk.close();
     });
   ```
5. 在 `src/api/sdk/index.ts` 中添加 SDK 方法

### 添加向量嵌入支持

**场景**: 你想启用向量搜索

**步骤**:
1. 创建嵌入适配器:
   ```typescript
   // src/infra/embedding/OpenAIEmbeddingAdapter.ts
   class OpenAIEmbeddingAdapter implements EmbeddingPort {
     async generateEmbeddings(chunks: TextChunk[]): Promise<number[][]> {
       // 调用 OpenAI API
     }
   }
   ```
2. 在容器中注册:
   ```typescript
   const embedder = new OpenAIEmbeddingAdapter(config, logger);
   ```
3. 在用例中取消注释嵌入代码:
   ```typescript
   // 在 IngestProjectOverview.ts 中
   await this.embedder.generateEmbeddings(chunks);
   await this.vectorIndex.indexChunks(chunks);
   ```

---

## <a id="known-limitations"></a>已知局限性

### 1. 向量嵌入已禁用

**问题**: 文本分块工作正常，但未实现向量嵌入生成。

**影响**: 无法对项目内容执行语义搜索。

**解决方法**: 文本块已被存储，可用于外部嵌入服务。

**未来修复**: 实现 `EmbeddingPort` 适配器 (OpenAI, 本地模型等)

### 2. 单一平台支持

**问题**: 仅支持 zread.ai 作为数据源。

**影响**: 无法直接从 GitHub 或其他平台抓取。

**解决方法**: 使用 zread.ai 作为中介。

**未来修复**: 添加 GitHub API 适配器, GitLab 适配器等。

### 3. SQLite 可扩展性

**问题**: SQLite 可能无法扩展到非常大的数据集 (数百万个项目)。

**影响**: 大型数据库的性能下降。

**解决方法**: 使用 WAL 模式，优化查询，添加索引。

**未来修复**: 为生产部署添加 PostgreSQL 适配器。

### 4. 无身份验证

**问题**: 没有用户身份验证或授权。

**影响**: 任何有访问权限的人都可以使用 CLI。

**解决方法**: 使用操作系统级别的权限。

**未来修复**: 如果作为服务公开，则添加身份验证层。

### 5. 有限的错误恢复

**问题**: 某些错误需要人工干预。

**影响**: 失败的作业可能需要手动重试。

**解决方法**: 使用 BullMQ 的内置重试机制。

**未来修复**: 添加死信队列和错误恢复工作流。

---

## <a id="future-enhancements"></a>未来增强

### 短期

1. **实现向量嵌入**
   - 添加 OpenAI 嵌入适配器
   - 启用语义搜索
   - 添加相似度查询

2. **添加更多测试**
   - 所有用例的单元测试
   - 适配器的集成测试
   - CLI 命令的 E2E 测试

3. **改进错误处理**
   - 更好的错误消息
   - 重试策略
   - 死信队列

4. **添加日志改进**
   - 结构化日志
   - 日志级别
   - 日志轮转

### 中期

1. **添加 Web UI**
   - 项目仪表板
   - 搜索界面
   - 导出管理

2. **添加 API 服务器**
   - REST API
   - GraphQL API
   - WebSocket 支持

3. **添加更多平台**
   - GitHub API 适配器
   - GitLab 适配器
   - Bitbucket 适配器

4. **添加更多导出格式**
   - PDF 导出
   - HTML 导出
   - JSON 导出

### 长期

1. **微服务架构**
   - 提取爬虫服务
   - 提取存储服务
   - 提取队列服务

2. **云部署**
   - Docker 容器
   - Kubernetes 编排
   - 云原生存储

3. **高级 RAG 功能**
   - 多模态嵌入
   - 混合搜索
   - 查询优化

4. **分析与监控**
   - 使用指标
   - 性能监控
   - 错误跟踪

---

## <a id="conclusion"></a>结论

ZRead-GitMiner 展示了 **六边形架构** 如何支持构建可维护、可测试和可扩展的应用程序。通过将业务逻辑与基础设施关注点隔离，代码库保持灵活且易于演进。

**关键要点**:

1. **端口与适配器**: 核心依赖于接口，而不是实现
2. **依赖注入**: 单一组合根将所有内容连接在一起
3. **清晰的边界**: 每一层都有特定的职责
4. **可测试性**: 业务逻辑可以在没有基础设施的情况下进行测试
5. **灵活性**: 易于替换实现而无需更改核心逻辑

如有问题或贡献，请参阅主 README.md 文件。

---

**最后更新**: 2024
**版本**: 1.0.0
