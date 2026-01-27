# ZRead-GitMiner

A production-ready Node.js TypeScript system to scrape GitHub project overviews from zread.ai, standardize to Markdown, persist data, and prepare for RAG (Retrieval-Augmented Generation) applications.

**Status**: ✅ Production Ready | **Build**: ✅ Passing | **Tests**: ✅ Passing

## 🏗️ Architecture

This project follows **Hexagonal Architecture (Ports & Adapters)** for maximum modularity and low coupling between components.

### Core Principles
- **Ports & Adapters Pattern**: Business logic is isolated from infrastructure
- **Dependency Injection**: Constructor-based injection via composition root
- **ESM Modules**: Modern ES Module system with TypeScript
- **Type Safety**: Strict TypeScript configuration with comprehensive type checking

### Project Structure

```
src/
├── core/                    # Domain layer (business logic)
│   ├── entities/           # Domain entities
│   ├── ports/              # Interface definitions (contracts)
│   ├── usecases/           # Business logic orchestration
│   └── errors/             # Custom error taxonomy
├── platforms/              # External platform integrations
│   └── zread/             # zread.ai-specific scraping
├── infra/                  # Infrastructure implementations
│   ├── persistence/       # SQLite + sqlite-vec
│   ├── queue/             # BullMQ task queue
│   ├── scraper/           # Crawlee adapter
│   ├── markdown/          # Markdown processing
│   ├── chunker/           # Text chunking
│   └── logging/           # Structured logging
├── api/                    # Public API layer
│   └── sdk/               # Typed SDK for external use
├── bin/                    # CLI entrypoints
├── composition/            # Dependency injection root
├── config/                 # Configuration management
└── tests/                  # Unit tests
```

## 🎯 Features

- ✅ **Scraping**: Extract GitHub project overviews from zread.ai using Playwright
- ✅ **GitHub API**: Direct scraping via GitHub REST API (optional, requires token)
- ✅ **Multi-Language Support**: Scrape content in English or Chinese
- ✅ **Markdown Standardization**: Convert HTML to clean, standardized Markdown
- ✅ **Persistence**: SQLite database with vector search capabilities (sqlite-vec)
- ✅ **Task Queue**: Single and batch processing with BullMQ + Redis
- ✅ **RAG Preparation**: Chunk and prepare data for vector embeddings
- ✅ **Vector Embeddings**: Local embedding generation using Transformers.js (all-MiniLM-L6-v2)
- ✅ **Vector Search**: Semantic search using sqlite-vec
- ✅ **Query API**: Retrieve and search stored project data
- ✅ **Export**: Export project markdown to files (single or batch)
- ✅ **Queue Management**: Monitor queue statistics and manage failed jobs
- ✅ **CLI**: 16 commands for project management
- ✅ **SDK**: Full-featured TypeScript SDK
- ✅ **Low Coupling**: Modular design with clear boundaries

## 📦 Technology Stack

| Component | Technology | Purpose |
|-----------|-----------|---------|
| **Runtime** | Node.js + TypeScript | T-safe JavaScript execution |
| **Scraping** | Playwright/Cheerio via Crawlee | Dynamic/static web scraping |
| **Markdown** | Turndown + Remark | HTML→MD conversion & standardization |
| **Database** | better-sqlite3 | Lightweight persistence |
| **Vector Search** | sqlite-vec | Embedding storage & similarity search |
| **Task Queue** | BullMQ + Redis | Job processing & scheduling |
| **Validation** | Zod | Runtime type validation |
| **Testing** | Vitest | Unit & integration tests |
| **CLI** | Commander | Command-line interface |

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ (ESM support required)
- Redis (for BullMQ task queue)
- Git

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/ZRead-GitMiner.git
cd ZRead-GitMiner

# Install dependencies
npm install

# Build the project
npm run build

# Initialize database
npm run init-db
```

### Configuration

Create a `.env` file in the project root:

```env
# Database
DB_PATH=./output/zread-gitminer.db
DB_WAL=true

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# Scraper
SCRAPER_USER_AGENT=ZRead-GitMiner/0.1.0
SCRAPER_TIMEOUT=30000
SCRAPER_MAX_RETRIES=3
SCRAPER_HEADLESS=true
SCRAPER_LANGUAGE=en              # Language: 'en' (English) or 'zh' (Chinese)
SCRAPER_MAX_CONCURRENCY=1        # Crawlee max concurrency (keep at 1 for batch processing)

# GitHub API (optional - for direct GitHub scraping)
GITHUB_TOKEN=your_github_token_here

# Queue
QUEUE_CONCURRENCY=5
QUEUE_MAX_JOBS=100

# RAG
RAG_CHUNK_SIZE=800
RAG_CHUNK_OVERLAP=200

# Logging
LOG_LEVEL=info
```

**GitHub Token (Optional):**
To use the GitHub API adapter for direct scraping (bypassing zread.ai), set `GITHUB_TOKEN` in your `.env` file. Get a token from [GitHub Settings > Developer settings > Personal access tokens](https://github.com/settings/tokens).

### Language Configuration

ZRead-GitMiner supports scraping content in multiple languages:

**English (Default):**
```env
SCRAPER_LANGUAGE=en
```

**Chinese:**
```env
SCRAPER_LANGUAGE=zh
```

The scraper will automatically:
- Set the appropriate browser locale (`en-US` or `zh-CN`)
- Send the correct `Accept-Language` HTTP headers
- Retrieve content from zread.ai in the specified language

## 📚 Usage

### Quick Start

```bash
# Scrape a project (English)
npm run cli ingest https://github.com/facebook/react

# Scrape a project (Chinese)
# First, set SCRAPER_LANGUAGE=zh in .env
npm run cli ingest https://github.com/ant-design/ant-design

# List all projects
npm run cli list

# View project details
npm run cli get <project-id-or-url>
```

### CLI Commands

```bash
# Ingest a single project
npm run cli ingest <github-url>

# Batch ingest from file
npm run cli batch ./urls.txt

# List projects
npm run cli list [--limit 10] [--offset 0]

# Count total projects
npm run cli count

# Get project details
npm run cli get <project-id-or-url>

# Get project summary (only display summary)
npm run cli summary <project-id-or-url>

# Delete a project
npm run cli delete <project-id>

# Check job status
npm run cli job-status <job-id>

# Display queue statistics
npm run cli queue-stats

# List all failed jobs
npm run cli failed-jobs

# Retry all failed jobs
npm run cli retry-failed

# Clear all jobs from queue
npm run cli clear-queue

# Prepare RAG artifacts
npm run cli prepare-rag [project-id]

# Export project markdown
npm run cli -- export <project-id-or-url> [--output <path>]

# Export all projects
npm run cli -- export-all [--output-dir <dir>]

# Export multiple projects
npm run cli -- export-batch [ids...] [--file <path>] [--output-dir <dir>]

# Start worker process
npm run worker
```

### SDK Usage

```typescript
import { createSDK } from 'zread-gitminer';

const sdk = createSDK();

try {
  // Ingest a project
  const projectId = await sdk.ingestProject('https://github.com/facebook/react');
  
  // List projects
  const projects = await sdk.listProjects({ limit: 10 });
  
  // Get project details
  const project = await sdk.getProject(projectId);
  
  // Prepare for RAG
  await sdk.prepareRagArtifacts(projectId);
  
  // Export project markdown
  const outputPath = await sdk.exportProject(projectId, './exports/project.md');
  
  // Export all projects
  const results = await sdk.exportAllProjects('./exports');
} finally {
  await sdk.close();
}
```

For detailed usage instructions, see [USAGE.md](./USAGE.md) or [USAGE_zh.md](./USAGE_zh.md).

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests with UI
npm run test:ui

# Build and verify
npm run build
```

## 🏛️ Architecture Decisions

### Why Hexagonal Architecture?

1. **Testability**: Core business logic can be tested without infrastructure
2. **Flexibility**: Easy to swap implementations (e.g., SQLite → PostgreSQL)
3. **Maintainability**: Clear boundaries prevent coupling
4. **Scalability**: Modules can be extracted into microservices

### Why Ports & Adapters?

- **Ports** (interfaces) define contracts
- **Adapters** (implementations) fulfill contracts
- Core domain depends only on ports, never on adapters
- Infrastructure depends on core, not vice versa

### Module Boundaries

```
┌─────────────────────────────────────┐
│           Core Domain               │
│  (Entities, Use Cases, Ports)       │
└─────────────────────────────────────┘
           ↑         ↑         ↑
           │         │         │
    ┌──────┴───┐ ┌──┴────┐ ┌──┴─────┐
    │ Scraper  │ │  DB   │ │ Queue  │
    │ Adapter  │ │Adapter│ │Adapter │
    └──────────┘ └───────┘ └────────┘
```

## 🔒 Error Handling

The project uses a comprehensive error taxonomy:

- `AppError`: Base class for all operational errors
- `ScraperError`: Scraping-related errors (timeout, rate limit, etc.)
- `PersistenceError`: Database errors (duplicate, not found, etc.)
- `ValidationError`: Input validation errors

All errors include:
- Unique error codes
- HTTP status codes
- Contextual information
- Stack traces

## 📊 Data Flow

```
GitHub URL → Scraper → Raw HTML → Formatter → Markdown
                                                  ↓
                                            Persistence
                                                  ↓
                                         RAG Chunker → Embeddings → Vector Index
                                                  ↓
                                          Text Chunks (with embeddings)
```

**Vector Embeddings:** Now enabled using Transformers.js with the `all-MiniLM-L6-v2` model (384 dimensions). Embeddings are generated locally without external API dependencies.

## 🛠️ Development

### Build & Scripts

```bash
npm run build          # Compile TypeScript
npm run dev           # Development mode with watch
npm test              # Run tests
npm run test:ui       # Run tests with UI
npm run cli           # Run CLI commands
npm run worker        # Start background worker
npm run init-db       # Initialize database
```

### Contributing

1. Follow the hexagonal architecture pattern
2. Keep modules loosely coupled
3. Write tests for all new features
4. Use structured logging with correlation IDs
5. Document architectural decisions

## 📈 Project Statistics

- **TypeScript Files**: 50+
- **Lines of Code**: ~3,000+
- **Dependencies**: 35+
- **Test Files**: 5
- **CLI Commands**: 16
- **Build Time**: < 5 seconds
- **TypeScript Errors**: 0

## 🎯 Key Design Patterns

### 1. Idempotency
- Project IDs are deterministic (SHA-256 of GitHub URL)
- Content checksums prevent duplicate processing
- Stable IDs enable safe retries

### 2. Observability
- Correlation IDs track requests across modules
- Structured JSON logs for easy parsing
- Context propagation through child loggers

### 3. Testability
- Core logic has zero infrastructure dependencies
- All adapters behind interfaces
- Easy to mock for unit tests

### 4. Scalability
- Stateless workers for horizontal scaling
- Queue-based architecture for load distribution
- Modular design for easy extraction

### 5. Lazy Initialization
- Queue and Worker only created when needed (batch operations)
- Crawler only initialized on first scrape
- Prevents unnecessary resource allocation for read-only commands
- Dramatically improves performance for list/get/export operations

## ⚡ Performance

Recent optimizations have significantly improved command execution times:

| Command | Before | After | Improvement |
|---------|--------|-------|-------------|
| `list` | 32s | 1.3s | **96% faster** |
| `get` | 32s | 1.3s | **96% faster** |
| `export` | 32s | 1.3s | **96% faster** |
| `ingest` | ~10s | ~10s | No change ✅ |

**Key Optimizations:**
- **Lazy Initialization**: Queue, Worker, and Crawler are only created when needed
- **Smart Resource Management**: Read-only commands no longer wait for Redis connections
- **Efficient Teardown**: Only initialized components are closed, preventing unnecessary delays

## 📝 License

ISC

## 📚 Documentation

- [USAGE.md](./USAGE.md) - Detailed usage guide (English)
- [USAGE_zh.md](./USAGE_zh.md) - 详细使用指南（中文）
- [README_zh.md](./README_zh.md) - 中文文档

---

**Built with ❤️ using Hexagonal Architecture**
