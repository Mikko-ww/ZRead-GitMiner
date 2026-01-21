# ZRead-GitMiner Architecture

## Table of Contents

1. [Project Overview](#project-overview)
2. [Hexagonal Architecture](#hexagonal-architecture)
3. [Layer Structure](#layer-structure)
4. [Directory Structure](#directory-structure)
5. [Data Flow](#data-flow)
6. [Key Components](#key-components)
7. [Design Patterns](#design-patterns)
8. [Technology Stack](#technology-stack)
9. [For Beginners: Learning Path](#for-beginners-learning-path)
10. [Common Tasks](#common-tasks)
11. [Known Limitations](#known-limitations)
12. [Future Enhancements](#future-enhancements)

---

## Project Overview

**ZRead-GitMiner** is a production-ready TypeScript application that scrapes GitHub project overviews from zread.ai, converts them to standardized Markdown format, and prepares the data for RAG (Retrieval-Augmented Generation) applications.

### Core Features

- **Web Scraping**: Extract project data from zread.ai using Playwright
- **Multi-Language Support**: Scrape content in English or Chinese
- **Markdown Standardization**: Convert HTML to clean, structured Markdown
- **Data Persistence**: Store projects in SQLite with vector search capabilities
- **Task Queue**: Process single or batch operations via BullMQ + Redis
- **RAG Preparation**: Chunk text and prepare for vector embeddings
- **Export Functionality**: Export projects to Markdown files
- **CLI Interface**: 11 commands for complete project management

### Why This Architecture?

This project follows **Hexagonal Architecture** (also known as Ports & Adapters) to achieve:

1. **Testability**: Core business logic can be tested without infrastructure dependencies
2. **Flexibility**: Easy to swap implementations (e.g., SQLite → PostgreSQL, Playwright → Puppeteer)
3. **Maintainability**: Clear boundaries prevent tight coupling between layers
4. **Scalability**: Modules can be extracted into microservices if needed

---

## Hexagonal Architecture

### What is Hexagonal Architecture?

Hexagonal Architecture, introduced by Alistair Cockburn, is a pattern that isolates the core business logic from external concerns (databases, web frameworks, UI, etc.).

**Key Principles:**

- **Core Domain** is at the center, containing business logic
- **Ports** are interfaces that define how the core interacts with the outside world
- **Adapters** are implemons that connect ports to external systems
- **Dependency Direction**: Infrastructure depends on core, never the reverse

### Visual Representation

```
┌─────────────────────────────────────────────────────────┐
│                     API Layer (CLI/SDK)                 │
│                                                         │
│  ┌───────────────────────────────────────────────────┐ │
│  │              Core Domain Layer                    │ │
│  │  ┌─────────────────────────────────────────────┐  │ │
│  │  │         Use Cases (Application Logic)       │  │ │
│  │  │  - IngestProjectOverview                    │  │ │
│  │  │  - PrepareRagArtifacts                      │  │ │
│  │  │  - ExportProjectMarkdown                    │  │ │
│  │  └─────────────────────────────────────────────┘  │ │
│  │  ┌─────────────────────────────────────────────┐  │ │
│  │  │         Entities (Domain Models)            │  │ │
│  │  │  - ProjectOverview                          │  │ │
│  │  │  - TextChunk                                │  │ │
│  │  └─────────────────────────────────────────────┘  │ │
│  │  ┌─────────────────────────────────────────────┐  │ │
│  │  │         Ports (Interfaces)                  │  │ │
│  │  │  - IScraperPort                             │  │ │
│  │  │  - IProjectRepository                       │  │ │
│  │  │  - IQueuePort                               │  │ │
│  │  │  - IChunkerPort                             │  │ │
│  │  └─────────────────────────────────────────────┘  │ │
│  └───────────────────────────────────────────────────┘ │
│                                                         │
├─────────────────────────────────────────────────────────┤
│              Infrastructure Layer (Adapters)            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │
│  │   Scraper    │  │  Repository  │  │    Queue     │ │
│  │   Adapter    │  │   Adapter    │  │   Adapter    │ │
│  │ (Playwright) │  │   (SQLite)   │  │  (BullMQ)    │ │
│  └──────────────┘  └──────────────┘  └──────────────┘ │
└─────────────────────────────────────────────────────────┘
```

### Dependency Flow

```
CLI → SDK → Use Case → Port (interface) → Adapter (implementation)
                ↓
            Entity (domain model)
                ↓
            Repository → Database
```

**Important**: Arrows point in the direction of dependency. The core never depends on infrastructure.

---

## Layer Structure

### 1. Core Layer (`src/core/`)

The heart of the application, containing pure business logic with zero infrastructure dependencies.

#### Entities (`src/core/entities/`)

Domain models representing business concepts:

- **ProjectOverview**: Represents a GitHub project with metadata
- **TextChunk**: Represents a chunk of text for RAG processing

#### Use Cases (`src/core/usecases/`)

Application-specific business logic:

- **IngestProjectOverview**: Orchestrates project scraping and storage
- **PrepareRagArtifacts**: Prepares text chunks for vector embeddings
- **ExportProjectMarkdown**: Exports projects to Markdown files

#### Ports (`src/core/ports/`)

Interfaces defining contracts for external dependencies:

- **ScraperPort**: Web scraping abstraction
- **ProjectRepository**: Data persistence abstraction
- **QueuePort**: Task queue abstraction
- **ChunkerPort**: Text chunking abstraction
- **VectorIndexPort**: Vector indexing abstraction
- **MarkdownPort**: Markdown processing abstraction

### 2. Infrastructure Layer (`src/infra/`)

Concrete implementations of ports, connecting to external systems.

#### Persistence (`src/infra/persistence/`)

- **ProjectRepositoryImpl**: SQLite implementation of ProjectRepository
- **ChunkRepository**: Stores text chunks
- **VectorIndexImpl**: Vector search using sqlite-vec
- **Migrations**: SQL schema definitions

#### Scraper (`src/infra/scraper/`)

- **CrawleeScraperAdapter**: Playwright-based web scraper

#### Queue (`src/infra/queue/`)

- **BullMQAdapter**: Redis-based task queue
- **Worker**: Background job processor

#### Markdown (`src/infra/markdown/`)

- **TurndownAdapter**: HTML to Markdown conversion
- **RemarkProcessor**: Markdown standardization

#### Chunker (`src/infra/chunker/`)

- **SimpleChunker**: Text splitting with sliding window

#### Logging (`src/infra/logging/`)

- **Logger**: Structured JSON logging

### 3. Platforms Layer (`src/platforms/`)

Platform-specific logic for external services:

- **zread**: zread.ai-specific HTML parsing and data extractio API Layer (`src/api/`)

Public interfaces for external consumption:

- **SDK**: Typed TypeScript SDK for programmatic access

### 5. Composition Layer (`src/composition/`)

Dependency injection and wiring:

- **container.ts**: Creates and connects all components (Composition Root)

### 6. Configuration Layer (`src/config/`)

Application configuration management:

- **index.ts**: Loads and validates environment variables

### 7. CLI Layer (`src/bin/`)

Command-line interface:

- **cli.ts**: 11 CLI commands
- **init-db.ts**: Database initialization script
- **worker.ts**: Background worker process

---

## Directory Structure

``/
├── core/                           # Core domain layer (business logic)
│   ├── entities/                   # Domain models
│   │   ├── ProjectOverview.ts      # Project entity
│   │   └── TextChunk.ts            # Text chunk entity
│   ├── ports/                      # Interface definitions (contracts)
│   │   ├── ScraperPort.ts          # Web scraping interface
│   │   ├── RepositoryPort.ts       # Data persistence interface
│   │   ├── QueuePort.ts            # Task queue interface
│   │   ├── ChunkerPort.ts          # Text chunking interface
│   │   ├── VectorIndexPort.ts      # Vector indexing interface
│   │   └── MarkdownPort.ts         # Markdown processing interface
│   ├── usecases/                   # Business logic orchestration
│   │   ├── IngestProjectOverview.ts    # Project scraping use case
│   │   ├── PrepareRagArtifacts.ts      # RAG preparation use case
│   │   └── ExportProjectMarkdown.ts    # Export use case
│   └── errors/                     # Custom error taxonomy
│       └── AppError.ts             # Base error class
├── platforms/                      # External platform integrations
│   └── zread/                      # zread.ai-specific logic
│       └─              # HTML parsing for zread.ai
├── infra/                          # Infrastructure implementations
│   ├── persistence/                # Data persistence
│   │   ├── sqlite/                 # SQLite connection
│   │   ├── repositories/           # Repository implementations
│   │   │   ├── ProjectRepositoryImpl.ts
│   │   │   └── ChunkRepository.ts
│   │   ├── vector/                 # Vector search
│   │   │   └── VectorIndexImpl.ts
│   │   └── migrations/             # SQL migrations
│   │       └── 0001_init.sql
│   ├── queue/                      # Task queue
│   │   └── bullmq/        # BullMQ implementation
│   │       ├── BullMQAdapter.ts
│   │       └── Worker.ts
│   ├── scraper/                    # Web scraping
│   │   └── crawlee/                # Crawlee adapter
│   │       └── CrawleeScraperAdapter.ts
│   ├── markdown/                   # Markdown processing
│   │   ├── turndown/               # HTML to Markdown
│   │   │   └── TurndownAdapter.ts
│   │   └── remark/                 # Markdown standardization
│   │       └── RemarkProcessor.ts
│   ├── chunker/                    # Text chunking
│   │   └── SimpleChunker.ts
│   ├── embedding/                  # Vector embeddings (placeholder)
│   │   └── OpenAIEmbeddingAdapter.ts
│   └── logging/                    # Structured logging
│       └── logger.ts
├── api/                            # Public API layer
│   └── sdk/                        # Typed SDK
│       └── index.ts
├── bin/                            # CLI entrypoints
│   ├── cli.ts                      # CLI commands
│   ├── init-db.ts                  # Database initialization
│   └── worker.ts                   # Background worker
├── composition/                    # Dependency injection
│   └── container.ts                # DI container (Composition Root)
└── config/                         # Configuration management
    └── index.ts                    # Config loader
```

---

## Data Flow

### 1. Project Ingestion Flow

```
User Input (GitHub URL)
    ↓
CLI Command (ingest)
    ↓
SDK.ingestProject()
    ↓
IngestProjectOverview Use Case
    ↓
┌─────────────────────────────────────┐
│ 1. Generate Project ID (SHA-256)   │
│ 2. Check if exists (idempotency)   │
│ 3. Scrape via ScraperPort          │
│ 4. Convert HTML to Markdown        │
│ 5. Calculate content checksum      │
│ 6. Save to ProjectRepository       │
│ 7. Chunk text via ChunkerPort      │
│ 8. (Future) Generate embeddings    │
└─────────────────────────────────────┘
    ↓
Success Response (Project ID)
```

### 2. Export Flow

```
User Input (export command)
    ↓
CLI Command (export)
    ↓
SDK.exportProject()
    ↓
ExportProjectMarkdown Use Case
    ↓
┌─────────────────────────────────────┐
│ 1. Resolve project ID or URL       │
│ 2. Fetch from ProjectRepository    │
│ 3. Determine output path           │
│ 4. Handle filename conflicts       │
│ 5. Generate frontmatter metadata   │
│ 6. Write to file system            │
└─────────────────────────────────────┘
    ↓
Success Response (File Path)
```

### 3. Batch Processing Flow

```
User Input (batch command + file)
    ↓
CLI Command (batch)
    ↓
SDK.ingestBatch()
    ↓
QueuePort.addBulk()
    ↓
BullMQ Queue (Redis)
    ↓
Worker Process
    ↓
For each job:
    ↓
IngestProjectOverview Use Case
    ↓
ProjectRepository.save()
    ↓
Job Complete / Failed
```

---

## Key Components

### Use Cases (Business Logic)

#### IngestProjectOverview

**Purpose**: Scrape and store GitHub project data

**Dependencies**:
- ScraperPort (web scraping)
- MarkdownPort (HTML conversion)
- ProjectRepository (data storage)
- ChunkerPort (text splitting)
- VectorIndexPort (vector indexing - disabled)

**Key Features**:
- Idempotent: Same URL always generates same project ID (SHA-256 hash)
- Duplicate detection: Checks if project already exists
- Content checksums: Detects content changes
- Automatic chunking: Prepares text for RAG

**Flow**:
1. Generate deterministic project ID from URL
2. Check if project already exists (return early if yes)
3. Scrape project page using Playwright
4. Convert raw HTML to standardized Markdown
5. Calculate content checksum (SHA-256)
6. Build project entity with metadata
7. Save to database
8. Chunk Markdown content for RAG

#### PrepareRagArtifacts

**Purpose**: Prepare project content for RAG applications

**Dependencies**:
- ProjectRepository (data retrieval)
- ChunkerPort (text splitting)
- VectorIndexPort (vector indexing - disabled)

**Key Features**:
- Single or batch processing
- Error isolation: One failure doesn't stop others
- Sliding window chunking with overlap

**Current Status**:
- ✅ Text chunking works
- ⏸️ Vector embedding generation disabled (needs implementation)
- ⏸️ Vector indexing disabled (waiting for embeddings)

#### ExportProjectMarkdown

**Purpose**: Export projects to Markdown files

**Dependencies**:
- ProjectRepository (data retrieval)

**Key Features**:
- Smart path detection (file vs directory)
- Automatic filename generation (`owner-repo.md`)
- Conflict resolution (adds `_1`, `_2` suffixes)
- Frontmatter metadata generation
- Batch export support

### Ports (Interfaces)

Ports define **what** the application needs, not **how** it's implemented.

#### ScraperPort

```typescript
interface ScraperPort {
  scrape(url: string): Promise<ScrapedData>;
  close(): Promise<void>;
}
```

**Purpose**: Abstract web scraping functionality

**Current Implementation**: CrawleeScraperAdapter (Playwright)

**Alternative Implementations**: Puppeteer, Cheerio, Axios + JSDOM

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

**Purpose**: Abstract data persistence

**Current Implementation**: ProjectRepositoryImpl (SQLite)

**Alternative Implementations**: PostgreSQL, MongoDB, MySQL

#### QueuePort

```typescript
interface QueuePort {
  add(jobName: string, data: unknown): Promise<string>;
  addBulk(jobs: JobData[]): Promise<string[]>;
  close(): Promise<void>;
}
```

**Purpose**: Abstract task queue operations

**Current Implementation**: BullMQAdapter (Redis)

**Alternative Implementations**: RabbitMQ, AWS SQS, Kafka

### Adapters (Implementations)

Adapters implement ports, connecting to real external systems.

#### CrawleeScraperAdapter

**Technology**: Playwright + Crawlee

**Features**:
- Headless browser automation
- Multi-language support (en/zh)
- Configurable timeouts and retries
- User agent customization

**Configuration**:
```env
SCRAPER_LANGUAGE=en          # or 'zh'
SCRAPER_HEADLESS=true
SCRAPER_TIMEOUT=30000
SCRAPER_MAX_RETRIES=3
```

#### ProjectRepositoryImpl

**Technology**: better-sqlite3

**Features**:
- Synchronous API (simpler error handling)
- WAL mode for better concurrency
- Full-text search support
- Vector extension (sqlite-vec)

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

**Technology**: BullMQ + Redis

**Features**:
- Job persistence
- Retry logic
- Job prioritization
- Progress tracking
- Concurrency control

**Configuration**:
```env
REDIS_HOST=localhost
REDIS_PORT=6379
QUEUE_CONCURRENCY=5
```

---

## Design Patterns

### 1. Hexagonal Architecture (Ports & Adapters)

**Purpose**: Isolate business logic from infrastructure

**Implementation**:
- Core defines ports (interfaces)
- Infrastructure provides adapters (implementations)
- Composition root wires them together

**Benefits**:
- Easy to test (mock ports)
- Easy to swap implementations
- Clear separation of concerns

### 2. Dependency Injection

**Purpose**: Loose coupling between components

**Implementation**:
- Constructor-based injection
- Single composition root (`container.ts`)
- No service locator pattern

**Example**:
```typescript
// Use case depends on interfaces, not implementations
class IngestProjectOverview {
  constructor(
    private scraper: ScraperPort,        // Interface
    private repository: ProjectRepository // Interface
  ) {}
}

// Container injects concrete implementations
const useCase = new IngestProjectOverview(
  new CrawleeScraperAdapter(),    // Concrete
  new ProjectRepositoryImpl()     // Concrete
);
```

### 3. Repository Pattern

**Purpose**: Abstract data access logic

**Implementation**:
- Repository interface in core layer
- Implementation in infrastructure layer
- Hides database details from business logic

**Benefits**:
- Easy to switch databases
- Testable without real database
- Consistent data access API

### 4. Adapter Pattern

**Purpose**: Convert one interface to another

**Implementation**:
- Each external system has an adapter
- Adapter implements a port interface
- Adapters are swappable

**Example**:
```typescript
// Port (interface)
interface ScraperPort {
  scrape(url: string): Promise<ScrapedData>;
}

// Adapter (implementation)
class CrawleeScraperAdapter implements ScraperPort {
  async scrape(url: string): Promise<ScrapedData> {
    // Playwright-specific implementation
  }
}
```

### 5. Strategy Pattern

**Purpose**: Select algorithm at runtime

**Implementation**:
- Different scraping strategies (Playwright, Cheerio)
- Different storage strategies (SQLite, PostgreSQL)
- Configured via dependency injection

### 6. Idempotency Pattern

**Purpose**: Safe retries and duplicate prevention

**Implementation**:
- Deterministic IDs (SHA-256 of URL)
- Content checksums
- Duplicate detection before processing

**Benefits**:
- Safe to retry failed operations
- No duplicate data
- Predictable behavior

---

## Technology Stack

### Runtime & Language

| Technology | Version | Purpose |
|------------|---------|---------|
| **Node.js** | 18+ | JavaScript runtime with ESM support |
| **TypeScript** | 5.x | Type-safe JavaScript with strict mode |

### Web Scraping

| Technology | Purpose |
|------------|---------|
| **Playwright** | Headless browser automation |
| **Crawlee** | Web scraping framework |
| **Cheerio** | HTML parsing (via Crawlee) |

### Data Processing

| Technology | Purpose |
|------------|---------|
| **Turndown** | HTML to Markdown conversion |
| **Remark** | Markdown processing and standardization |

### Data Persistence

| Technology | Purpose |
|------------|---------|
| **better-sqlite3** | Embedded SQL database |
| **sqlite-vec** | Vector similarity search extension |

### Task Queue

| Technology | Purpose |
|------------|---------|
| **BullMQ** | Job queue and worker management |
| **Redis** | Queue backend and job storage |

### CLI & Utilities

| Technology | Purpose |
|------------|---------|
| **Commander.js** | CLI framework |
| **dotenv** | Environment variable management |
| **Zod** | Runtime type validation |

### Testing

| Technology | Purpose |
|------------|---------|
| **Vitest** | Unit and integration testing |

---

## For Beginners: Learning Path

### Step 1: Understand the Problem Domain

**Start here**: Read `README.md` to understand what the application does.

**Key Questions**:
- What is zread.ai?
- Why scrape GitHub project overviews?
- What is RAG (Retrieval-Augmented Generation)?

### Step 2: Explore Use Cases (Business Logic)

**Read these files first**:
1. `src/core/usecases/IngestProjectOverview.ts`
2. `src/core/usecases/ExportProjectMarkdown.ts`
3. `src/core/usecases/PrepareRagArtifacts.ts`

**What to look for**:
- What does each use case do?
- What dependencies does it need?
- How does it orchestrate the workflow?

### Step 3: Understand Ports (Interfaces)

**Read these files**:
- `src/core/ports/ScraperPort.ts`
- `src/core/ports/RepositoryPort.ts`
- `src/core/ports/QueuePort.ts`

**Key Concept**: Ports define **what** the application needs, not **how** it's implemented.

### Step 4: Explore Adapters (Implementations)

**Read these files**:
- `src/infra/scraper/crawlee/CrawleeScraperAdapter.ts`
- `src/infra/persistence/repositories/ProjectRepositoryImpl.ts`
- `src/infra/queue/bullmq/BullMQAdapter.ts`

**What to look for**:
- How does the adapter implement the port interface?
- What external library does it use?
- How does it handle errors?

### Step 5: Follow the Wiring (Dependency Injection)

**Read this file**: `src/composition/container.ts`

**What to look for**:
- How are adapters created?
- How are they injected into use cases?
- What is the initialization order?

### Step 6: Try the CLI

**Run these commands**:
```bash
# Initialize database
npm run init-db

# Scrape a project
npm run cli ingest https://github.com/facebook/react

# List projects
npm run cli list

# Export a project
npm run cli export https://github.com/facebook/react
```

**What to observe**:
- How does the CLI call the SDK?
- How does the SDK call use cases?
- How do use cases call adapters?

### Step 7: Trace Code Execution

**Pick a simple flow**: Export a project

**Trace the path**:
1. `src/bin/cli.ts` - CLI command handler
2. `src/api/sdk/index.ts` - SDK method
3. `src/core/usecases/ExportProjectMarkdown.ts` - Use case
4. `src/infra/persistence/repositories/ProjectRepositoryImpl.ts` - Repository
5. Database query

### Step 8: Add a Simple Feature

**Try this**: Add a new CLI command to count projects

**Steps**:
1. Add method to `ProjectRepository` interface (port)
2. Implement method in `ProjectRepositoryImpl` (adapter)
3. Create a new use case or add to existing one
4. Add CLI command in `src/bin/cli.ts`
5. Add SDK method in `src/api/sdk/index.ts`

### Step 9: Understand Testing Strategy

**Read test files** (when available):
- Unit tests for use cases (mock ports)
- Integration tests for adapters (real dependencies)
- E2E tests for CLI commands

### Step 10: Study Design Patterns

**Key patterns to understand**:
- Hexagonal Architecture
- Dependency Injection
- Repository Pattern
- Adapter Pattern
- Idempotency Pattern

---

## Common Tasks

### Adding a New Scraper

**Scenario**: You want to add a Puppeteer-based scraper

**Steps**:
1. Create `src/infra/scraper/puppeteer/PuppeteerScraperAdapter.ts`
2. Implement `ScraperPort` interface
3. Register in `src/composition/container.ts`:
   ```typescript
   const scraper = new PuppeteerScraperAdapter(config, logger);
   ```
4. No changes needed in use cases!

### Adding a New Storage Backend

**Scenario**: You want to use PostgreSQL instead of SQLite

**Steps**:
1. Create `src/infra/persistence/postgres/PostgresRepositoryImpl.ts`
2. Implement `ProjectRepository` interface
3. Register in `src/composition/container.ts`:
   ```typescript
   const projectRepository = new PostgresRepositoryImpl(pgClient, logger);
   ```
4. No changes needed in use cases!

### Adding a New CLI Command

**Scenario**: You want to add a "search" command

**Steps**:
1. Add search method to `ProjectRepository` interface (if needed)
2. Implement in `ProjectRepositoryImpl`
3. Create or update use case in `src/core/usecases/`
4. Add CLI command in `src/bin/cli.ts`:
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
5. Add SDK method in `src/api/sdk/index.ts`

### Adding Vector Embedding Support

**Scenario**: You want to enable vector search

**Steps**:
1. Create embedding adapter:
   ```typescript
   // src/infra/embedding/OpenAIEmbeddingAdapter.ts
   class OpenAIEmbeddingAdapter implements EmbeddingPort {
     async generateEmbeddings(chunks: TextChunk[]): Promise<number[][]> {
       // Call OpenAI API
     }
   }
   ```
2. Register in container:
   ```typescript
   const embedder = new OpenAIEmbeddingAdapter(config, logger);
   ```
3. Uncomment embedding code in use cases:
   ```typescript
   // In IngestProjectOverview.ts
   await this.embedder.generateEmbeddings(chunks);
   await this.vectorIndex.indexChunks(chunks);
   ```

---

## Known Limitations

### 1. Vector Embedding Disabled

**Issue**: Text chunking works, but vector embedding generation is not implemented.

**Impact**: Cannot perform semantic search on project content.

**Workaround**: Text chunks are stored and can be used with external embedding services.

**Future Fix**: Implement `EmbeddingPort` adapter (OpenAI, local models, etc.)

### 2. Single Platform Support

**Issue**: Only supports zread.ai as a data source.

**Impact**: Cannot scrape directly from GitHub or other platforms.

**Workaround**: Use zread.ai as an intermediary.

**Future Fix**: Add GitHub API adapter, GitLab adapter, etc.

### 3. SQLite Scalability

**Issue**: SQLite may not scale for very large datasets (millions of projects).

**Impact**: Performance degradation with large databases.

**Workaround**: Use WAL mode, optimize queries, add indexes.

**Future Fix**: Add PostgreSQL adapter for production deployments.

### 4. No Authentication

**Issue**: No user authentication or authorization.

**Impact**: Anyone with access can use the CLI.

**Workaround**: Use OS-level permissions.

**Future Fix**: Add authentication layer if exposing as a service.

### 5. Limited Error Recovery

**Issue**: Some errors require manual intervention.

**Impact**: Failed jobs may need manual retry.

**Workaround**: Use BullMQ's built-in retry mechanism.

**Future Fix**: Add dead letter queue and error recovery workflows.

---

## Future Enhancements

### Short Term

1. **Implement Vector Embeddings**
   - Add OpenAI embedding adapter
   - Enable semantic search
   - Add similarity queries

2. **Add More Tests**
   - Unit tests for all use cases
   - Integration tests for adapters
   - E2E tests for CLI commands

3. **Improve Error Handling**
   - Better error messages
   - Retry strategies
   - Dead letter queue

4. **Add Logging Improvements**
   - Structured logging
   - Log levels
   - Log rotation

### Medium Term

1. **Add Web UI**
   - Project dashboard
   - Search interface
   - Export management

2. **Add API Server**
   - REST API
   - GraphQL API
   - WebSocket support

3. **Add More Platforms**
   - GitHub API adapter
   - GitLab adapter
   - Bitbucket adapter

4. **Add More Export Formats**
   - PDF export
   - HTML export
   - JSON export

### Long Term

1. **Microservices Architecture**
   - Extract scraper service
   - Extract storage service
   - Extract queue service

2. **Cloud Deployment**
   - Docker containers
   - Kubernetes orchestration
   - Cloud-native storage

3. **Advanced RAG Features**
   - Multi-modal embeddings
   - Hybrid search
   - Query optimization

4. **Analytics & Monitoring**
   - Usage metrics
   - Performance monitoring
   - Error tracking

---

## Conclusion

ZRead-GitMiner demonstrates how **Hexagonal Architecture** enables building maintainable, testable, and scalable applications. By isolating business logic from infrastructure concerns, the codebase remains flexible and easy to evolve.

**Key Takeaways**:

1. **Ports & Adapters**: Core depends on interfaces, not implementations
2. **Dependency Injection**: Single composition root wires everything together
3. **Clear Boundaries**: Each layer has a specific responsibility
4. **Testability**: Business logic can be tested without infrastructure
5. **Flexibility**: Easy to swap implementations without changing core logic

For questions or contributions, please refer to the main README.md file.

---

**Last Updated**: 2024
**Version**: 1.0.0
