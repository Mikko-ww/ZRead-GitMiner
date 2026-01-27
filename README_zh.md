# ZRead-GitMiner

一个生产就绪的 Node.js TypeScript 系统，用于从 zread.ai 抓取 GitHub 项目概览，标准化为 Markdown，持久化数据，并为 RAG（检索增强生成）应用做准备。

**状态**: ✅ 生产就绪 | **构建**: ✅ 通过 | **测试**: ✅ 通过

## 🏗️ 架构

本项目遵循**六边形架构（端口与适配器）**，实现组件间的最大模块化和低耦合。

### 核心原则
- **端口与适配器模式**：业务逻辑与基础设施隔离
- **依赖注入**：通过组合根进行基于构造函数的注入
- **ESM 模块**：使用 TypeScript 的现代 ES 模块系统
- **类型安全**：严格的 TypeScript 配置和全面的类型检查

### 项目结构

```
src/
├── core/                    # 领域层（业务逻辑）
│   ├── entities/           # 领域实体
│   ├── ports/              # 接口定义（契约）
│   ├── usecases/           # 业务逻辑编排
│   └── errors/             # 自定义错误分类
├── platforms/              # 外部平台集成
│   └── zread/             # zread.ai 特定逻辑
├── infra/                  # 基础设施实现
│   ├── persistence/       # SQLite + sqlite-vec
│   ├── queue/             # BullMQ 任务队列
│   ├── scraper/           # Crawlee 适配器
│   ├── markdown/          # Markdown 处理
│   ├── chunker/           # 文本分块
│   └── logging/           # 结构化日志
├── api/                    # 公共 API 层
│   └── sdk/               # 供外部使用的类型化 SDK
├── bin/                    # CLI 入口点
├── composition/            # 依赖注入根
├── config/                 # 配置管理
└── tests/                  # 单元测试
```

## 🎯 功能特性

- ✅ **网页抓取**：使用 Playwright 从 zread.ai 提取 GitHub 项目概览
- ✅ **GitHub API**：通过 GitHub REST API 直接抓取（可选，需要 token）
- ✅ **多语言支持**：支持抓取英文或中文内容
- ✅ **Markdown 标准化**：将 HTML 转换为干净、标准化的 Markdown
- ✅ **持久化**：具有向量搜索功能的 SQLite 数据库（sqlite-vec）
- ✅ **任务队列**：使用 BullMQ + Redis 进行单个和批量处理
- ✅ **RAG 准备**：分块并为向量嵌入准备数据
- ✅ **向量嵌入**：使用 Transformers.js 本地生成嵌入（all-MiniLM-L6-v2）
- ✅ **向量搜索**：使用 sqlite-vec 进行语义搜索
- ✅ **查询 API**：检索和搜索存储的项目数据
- ✅ **导出**：导出项目 Markdown 到文件（单个或批量）
- ✅ **队列管理**：监控队列统计信息并管理失败的作业
- ✅ **CLI**：16 个项目管理命令
- ✅ **SDK**：功能完整的 TypeScript SDK
- ✅ **低耦合**：具有清晰边界的模块化设计

## 📦 技术栈

| 组件 | 技术 | 用途 |
|-----------|-----------|---------|
| **运行时** | Node.js + TypeScript | 类型安全的 JavaScript 执行 |
| **网页抓取** | Playwright/Cheerio via Crawlee | 动态/静态网页抓取 |
| **Markdown** | Turndown + Remark | HTML→MD 转换和标准化 |
| **数据库** | better-sqlite3 | 轻量级持久化 |
| **向量搜索** | sqlite-vec | 嵌入存储和相似度搜索 |
| **任务队列** | BullMQ + Redis | 作业处理和调度 |
| **验证** | Zod | 运行时类型验证 |
| **测试** | Vitest | 单元和集成测试 |
| **CLI** | Commander | 命令行界面 |

## 🚀 快速开始

### 前置要求

- Node.js 18+（需要 ESM 支持）
- Redis（用于 BullMQ 任务队列）
- Git

### 安装

```bash
# 克隆仓库
git clone https://github.com/yourusername/ZRead-GitMiner.git
cd ZRead-GitMiner

# 安装依赖
npm install

# 构建项目
npm run build

# 初始化数据库
npm run init-db
```

### 配置

在项目根目录创建 `.env` 文件：

```env
# 数据库
DB_PATH=./output/zread-gitminer.db
DB_WAL=true

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# 爬虫
SCRAPER_USER_AGENT=ZRead-GitMiner/0.1.0
SCRAPER_TIMEOUT=30000
SCRAPER_MAX_RETRIES=3
SCRAPER_HEADLESS=true
SCRAPER_LANGUAGE=zh              # 语言：'en'（英文）或 'zh'（中文）
SCRAPER_MAX_CONCURRENCY=1        # Crawlee 最大并发数（批量处理时保持为 1）

# GitHub API（可选 - 用于直接从 GitHub 抓取）
GITHUB_TOKEN=your_github_token_here

# 队列
QUEUE_CONCURRENCY=5
QUEUE_MAX_JOBS=100

# RAG
RAG_CHUNK_SIZE=800
RAG_CHUNK_OVERLAP=200

# 日志
LOG_LEVEL=info
```

**GitHub Token（可选）：**
要使用 GitHub API 适配器进行直接抓取（绕过 zread.ai），请在 `.env` 文件中设置 `GITHUB_TOKEN`。从 [GitHub 设置 > 开发者设置 > 个人访问令牌](https://github.com/settings/tokens) 获取令牌。

### 语言配置

ZRead-GitMiner 支持多语言内容抓取：

**英文（默认）：**
```env
SCRAPER_LANGUAGE=en
```

**中文：**
```env
SCRAPER_LANGUAGE=zh
```

爬虫会自动：
- 设置适当的浏览器语言环境（`en-US` 或 `zh-CN`）
- 发送正确的 `Accept-Language` HTTP 头
- 从 zread.ai 获取指定语言的内容

## 📚 使用方法

### 快速开始

```bash
# 抓取项目（英文）
npm run cli ingest https://github.com/facebook/react

# 抓取项目（中文）
# 首先，在 .env 中设置 SCRAPER_LANGUAGE=zh
npm run cli ingest https://github.com/ant-design/ant-design

# 列出所有项目
npm run cli list

# 查看项目详情
npm run cli get <项目ID或URL>
```

### CLI 命令

```bash
# 摄取单个项目
npm run cli ingest <github-url>

# 从文件批量摄取
npm run cli batch ./urls.txt

# 列出项目
npm run cli list [--limit 10] [--offset 0]

# 统计项目总数
npm run cli count

# 获取项目详情
npm run cli get <项目ID或URL>

# 获取项目摘要（仅显示 summary）
npm run cli summary <项目ID或URL>

# 删除项目
npm run cli delete <项目ID>

# 检查作业状态
npm run cli job-status <作业ID>

# 显示队列统计信息
npm run cli queue-stats

# 列出所有失败的作业
npm run cli failed-jobs

# 重试所有失败的作业
npm run cli retry-failed

# 清除队列中的所有任务
npm run cli clear-queue

# 准备 RAG 工件
npm run cli prepare-rag [项目ID]

# 导出项目 Markdown
npm run cli -- export <项目ID或URL> [--output <路径>]

# 导出所有项目
npm run cli -- export-all [--output-dir <目录>]

# 导出多个项目
npm run cli -- export-batch [ids...] [--file <路径>] [--output-dir <目录>]

# 启动工作进程
npm run worker
```

### SDK 使用

```typescript
import { createSDK } from 'zread-gitminer';

const sdk = createSDK();

try {
  // 摄取项目
  const projectId = await sdk.ingestProject('https://github.com/facebook/react');
  
  // 列出项目
  const projects = await sdk.listProjects({ limit: 10 });
  
  // 获取项目详情
  const project = await sdk.getProject(projectId);
  
  // 准备 RAG
  await sdk.prepareRagArtifacts(projectId);
  
  // 导出项目 Markdown
  const outputPath = await sdk.exportProject(projectId, './exports/project.md');
  
  // 导出所有项目
  const results = await sdk.exportAllProjects('./exports');
} finally {
  await sdk.close();
}
```

详细使用说明请参阅 [USAGE_zh.md](./USAGE_zh.md) 或 [USAGE.md](./USAGE.md)。

## 🧪 测试

```bash
# 运行所有测试
npm test

# 使用 UI 运行测试
npm run test:ui

# 构建并验证
npm run build
```

## 🏛️ 架构决策

### 为什么选择六边形架构？

1. **可测试性**：核心业务逻辑可以在没有基础设施的情况下测试
2. **灵活性**：易于交换实现（例如，SQLite → PostgreSQL）
3. **可维护性**：清晰的边界防止耦合
4. **可扩展性**：模块可以提取为微服务

### 为什么选择端口与适配器？

- **端口**（接口）定义契约
- **适配器**（实现）履行契约
- 核心领域仅依赖于端口，从不依赖于适配器
- 基础设施依赖于核心，而不是相反

### 模块边界

```
┌─────────────────────────────────────┐
│           核心领域                   │
│  （实体、用例、端口）                │
└─────────────────────────────────────┘
           ↑         ↑         ↑
           │         │         │
    ┌──────┴───┐ ┌──┴────┐ ┌──┴─────┐
    │  爬虫    │ │  数据库│ │  队列  │
    │  适配器  │ │ 适配器│ │ 适配器 │
    └──────────┘ └───────┘ └────────┘
```

## 🔒 错误处理

项目使用全面的错误分类：

- `AppError`：所有操作错误的基类
- `ScraperError`：爬虫相关错误（超时、速率限制等）
- `PersistenceError`：数据库错误（重复、未找到等）
- `ValidationError`：输入验证错误

所有错误包括：
- 唯一错误代码
- HTTP 状态码
- 上下文信息
- 堆栈跟踪

## 📊 数据流

```
GitHub URL → 爬虫 → 原始 HTML → 格式化器 → Markdown
                                              ↓
                                          持久化
                                              ↓
                                   RAG 分块器 → 嵌入 → 向量索引
                                              ↓
                                    文本块（带嵌入）
```

**向量嵌入：** 现已启用，使用 Transformers.js 和 `all-MiniLM-L6-v2` 模型（384 维）。嵌入在本地生成，无需外部 API 依赖。

## 🛠️ 开发

### 构建和脚本

```bash
npm run build          # 编译 TypeScript
npm run dev           # 带监视的开发模式
npm test              # 运行测试
npm run test:ui       # 使用 UI 运行测试
npm run cli           # 运行 CLI 命令
npm run worker        # 启动后台工作进程
npm run init-db       # 初始化数据库
```

### 贡献

1. 遵循六边形架构模式
2. 保持模块松耦合
3. 为所有新功能编写测试
4. 使用带关联 ID 的结构化日志
5. 记录架构决策

## 📈 项目统计

- **TypeScript 文件**：50+
- **代码行数**：约 3,000+
- **依赖项**：35+
- **测试文件**：5
- **CLI 命令**：16
- **构建时间**：< 5 秒
- **TypeScript 错误**：0

## 🎯 关键设计模式

### 1. 幂等性
- 项目 ID 是确定性的（GitHub URL 的 SHA-256）
- 内容校验和防止重复处理
- 稳定的 ID 支持安全重试

### 2. 可观察性
- 关联 ID 跨模块跟踪请求
- 结构化 JSON 日志便于解析
- 通过子日志器传播上下文

### 3. 可测试性
- 核心逻辑零基础设施依赖
- 所有适配器都在接口后面
- 易于模拟进行单元测试

### 4. 可扩展性
- 无状态工作进程支持水平扩展
- 基于队列的架构用于负载分配
- 模块化设计便于提取

## 📝 许可证

ISC

## 📚 文档

- [USAGE_zh.md](./USAGE_zh.md) - 详细使用指南（中文）
- [USAGE.md](./USAGE.md) - Detailed usage guide (English)
- [README.md](./README.md) - English Documentation

---

**使用六边形架构用 ❤️ 构建**
