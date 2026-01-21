# AGENTS.md - Developer Guide for AI Coding Agents

This guide provides essential information for AI coding agents working on the ZRead-GitMiner codebase.

## 🏗️ Architecture Overview

**ZRead-GitMiner** follows **Hexagonal Architecture (Ports & Adapters)** with strict separation of concerns:

- **`src/core/`**: Business logic (Entities, Use Cases, Ports/Interfaces)
- **`src/infra/`**: Infrastructure implementations (Adapters for DB, Queue, Scraper, etc.)
- **`src/platforms/`**: External platform integrations (zread.ai scraping logic)
- **`src/api/`**: Public API layer (SDK)
- **`src/bin/`**: CLI entrypoints
- **`src/composition/`**: Dependency injection container
- **`src/config/`**: Configuration management
- **`src/tests/`**: Unit tests

**Key Principle**: Core domain depends only on ports (interfaces), never on adapters (implementations).

## 🔨 Build, Lint, and Test Commands

### Build Commands
```bash
npm run build          # Compile TypeScript to dist/
npm run dev            # Development mode with watch
```

### Test Commands
```bash
# Run all tests
npm test

# Run tests with UI
npm run test:ui

# Run a single test file
npx vitest src/tests/unit/markdown.test.ts

# Run a specific test case by name
npx vitest -t "should convert HTML to Markdown"

# Watch mode
npx vitest --watch
```

### Lint and Format
```bash
npm run lint           # ESLint (if configured)
npm run format         # Prettier (if configured)
```

### Database Commands
```bash
npm run init-db        # Initialize SQLite database with schema
```

### CLI and Worker
```bash
npm run cli            # Run CLI commands
npm run worker         # Start background worker process
```

## 📝 Code Style Guidelines

### 1. Import Statements

**CRITICAL**: This project uses **ES Modules (ESM)**. All relative imports **MUST** include the `.js` extension:

```typescript
// ✅ CORRECT
import { loadConfig } from '../config/index.js';
import type { Logger } from '../../infra/logging/logger.js';
import { ScraperPort } from '../../../core/ports/ScraperPort.js';

// ❌ WRONG
import { loadConfig } from '../config/index';
import { Logger } from '../../infra/logging/logger';
```

**Import Patterns**:
- Use `import type` for type-only imports to avoid circular dependencies
- External libraries: `import { PlaywrightCrawler } from 'crawlee';`
- Internal modules: Use relative paths with `.js` extension
- No path aliases (like `@/`) are configured

### 2. Type Definitions

**Use `interface` for**:
- Domain entities (`ProjectOverview`, `VectorChunk`)
- Ports/contracts (`ScraperPort`, `RepositoryPort`)
- Configuration objects
- Object shapes with properties

**Use `type` for**:
- Union types: `type LogLevel = 'debug' | 'info' | 'warn' | 'error';`
- Type aliases: `type Config = z.infer<typeof configSchema>;`
- Intersection types
- Mapped types

**Naming**: Always use **PascalCase** for types and interfaces.

```typescript
// ✅ CORRECT
export interface ProjectOverview {
  id: string;
  githubUrl: string;
  title: string;
}

export type JobStatus = 'pending' | 'processing' | 'completed' | 'failed';

// ❌ WRONG
export interface projectOverview { ... }
export type job_status = 'pending' | 'processing';
```

### 3. Naming Conventions

| Element | Convention | Example |
|---------|-----------|---------|
| Variables | camelCase | `projectId`, `githubUrl` |
| Functions | camelCase | `ingestProject`, `createContainer` |
| Classes | PascalCase | `IngestProjectOverview`, `BullMQAdapter` |
| Interfaces | PascalCase | `ScraperPort`, `ProjectOverview` |
| Types | PascalCase | `LogLevel`, `Config` |
| Implementations | `[Name]Impl` or `[Name]Adapter` | `ProjectRepositoryImpl`, `CrawleeScraperAdapter` |
| Files (entities) | PascalCase | `ProjectOverview.ts`, `VectorChunk.ts` |
| Files (scripts) | kebab-case | `init-db.ts`, `cli.ts` |
| Constants | UPPER_SNAKE_CASE | `ZREAD_SELECTORS`, `MAX_RETRIES` |

### 4. Error Handling

**Custom Error Hierarchy**:
```typescript
// Base class for all operational errors
export abstract class AppError extends Error {
  abstract readonly code: string;
  readonly statusCode: number;
  readonly isOperational: boolean = true;
  
  constructor(message: string, statusCode: number, public readonly context?: Record<string, any>) {
    super(message);
    this.statusCode = statusCode;
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}
```

**Error Types**:
- `AppError`: Base class for all operational errors
- `ScraperError`: Scraping-related errors (timeout, rate limit, etc.)
- `PersistenceError`: Database errors (duplicate, not found, etc.)
- `ValidationError`: Input validation errors

**Usage**:
```typescript
// ✅ CORRECT - Throw specific errors with context
throw new DuplicateEntryError('Project already exists', { projectId });

// ✅ CORRECT - Catch and log errors at boundaries
try {
  await this.scraper.scrape(url);
} catch (error) {
  this.logger.error('Scraping failed', error as Error, { url });
  throw error;
}

// ❌ WRONG - Generic errors without context
throw new Error('Something went wrong');
```

### 5. Async/Await Patterns

**Always use `async/await`** for asynchronous operations:

```typescript
// ✅ CORRECT
async execute(githubUrl: string): Promise<string> {
  const projectId = this.generateProjectId(githubUrl);
  const scrapedData = await this.scraper.scrape(githubUrl);
  const markdown = await this.markdown.standardize(scrapedData.rawHtml);
  await this.projectRepo.save(project);
  return projectId;
}

// ❌ WRONG - Mixing promises and callbacks
execute(githubUrl: string): Promise<string> {
  return this.scraper.scrape(githubUrl).then(data => {
    return this.markdown.standardize(data.rawHtml);
  });
}
```

### 6. Logging Patterns

**Structured Logging** with contextual information:

```typescript
// ✅ CORRECT - Structured logs with context
this.logger.info('Starting project ingestion', { githubUrl, projectId });
this.logger.error('Scraping failed', error, { url, retryCount });

// Create child loggers for correlation
const childLogger = this.logger.child({ correlationId: nanoid() });

// ❌ WRONG - Plain string logging
console.log('Starting ingestion');
console.error('Error:', error.message);
```

**Log Levels**: `debug`, `info`, `warn`, `error`

### 7. Dependency Injection

**Constructor-based injection** via the composition root:

```typescript
// ✅ CORRECT - Dependencies injected via constructor
export class IngestProjectOverview {
  constructor(
    private scraper: ScraperPort,
    private markdown: MarkdownPort,
    private projectRepo: ProjectRepository,
    private chunker: ChunkerPort,
    private vectorIndex: VectorIndexPort,
    private logger: Logger
  ) {}
}

// Wire dependencies in src/composition/container.ts
const ingestUseCase = new IngestProjectOverview(
  scraper,
  markdownAdapter,
  projectRepository,
  chunker,
  vectorIndex,
  logger
);
```

## 🧪 Testing Guidelines

### Test Structure

**Location**: `src/tests/unit/`
**Naming**: `[module].test.ts` (e.g., `markdown.test.ts`, `chunker.test.ts`)

### Test Patterns

```typescript
import { describe, it, expect } from 'vitest';
import { createLogger } from '../../infra/logging/logger.js';
import { loadConfig } from '../../config/index.js';

describe('ComponentName', () => {
  it('should perform expected behavior', () => {
    // Arrange
    const logger = createLogger('error'); // Suppress logs in tests
    const config = loadConfig();
    const component = new Component(config, logger);
    
    // Act
    const result = component.doSomething();
    
    // Assert
    expect(result).toBe(expectedValue);
  });
});
```

**Key Points**:
- Use `createLogger('error')` to suppress logs during tests
- Use `loadConfig()` for real configuration
- Prefer real implementations over mocks when lightweight
- Use `.js` extensions in test imports

## 🏛️ Architecture Patterns

### Adding New Features

**1. Define the Port (Interface)**
```typescript
// src/core/ports/NewFeaturePort.ts
export interface NewFPort {
  doSomething(input: string): Promise<Result>;
}
```

**2. Create the Adapter (Implementation)**
```typescript
// src/infra/feature/NewFeatureAdapter.ts
import type { NewFeaturePort } from '../../core/ports/NewFeaturePort.js';
import type { Logger } from '../logging/logger.js';

export class NewFeatureAdapter implements NewFeaturePort {
  constructor(private logger: Logger) {}
  
  async doSomething(input: string): Promise<Result> {
    this.logger.info('Doing something', { input });
    // Implementation
  }
}
```

**3. Wire in Composition Root**
```typescript
// src/composition/container.ts
const newFeature = new NewFeatureAdapter(logger);

// Add to container interface and return object
```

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

**Rules**:
- Core never imports from infra
- Infra imports from core (ports only)
- Use cases orchestrate ports
- Adapters implement ports

## 📦 Key Technologies

| Component | Technology | Notes |
|-----------|-----------|-------|
| Runtime | Node.js 18+ | ESM required |
| Language | TypeScript | Strict mode enabled |
| Scraping | Crawlee + Playwright | Dynamic web scraping |
| Database | better-sqlite3 | Synchronous SQLite |
| Vector | sqlite-vec | Vector embeddings (disabled) |
| Queue | BullMQ + Redis | Background jobs |
| Validation | Zod | Runtime type validation |
| Testing | Vitest | Unit tests |
| Markdown | Turndown + Remark | HTML→MD conversion |

## 🔧 onfiguration

**Key Settings** (from `tsconfig.json`):
- `"module": "nodenext"` - ES Modules
- `"moduleResolution": "nodenext"` - Node.js ESM resolution
- `"strict": true"` - Strict type checking
- `"noUncheckedIndexedAccess": true"` - Array access safety
- `"verbatimModuleSyntax": true"` - Explicit import/export

## 🚨 Common Pitfalls

### ❌ Missing .js Extensions
```typescript
// ❌ WRONG - Will fail at runtime
import { loadConfig } from '../config/index';

// ✅ CORRECT
import { loadConfig } from '../config/index.js';
```

### ❌ Importing Implementations in Core
```typescript
// ❌ WRONG - Core importing from infra
import { CrawleeScraperAdapter } from '../../infra/scraper/crawlee/CrawleeScraperAdapter.js';

// ✅ CORRECT - Core importing ports only
import type { ScraperPort } from '../ports/ScraperPort.js';
```

### ❌ Not Using Structured Logging
```typescript
// ❌ WRONG
console.log('Processing project:', projectId);

// ✅ CORRECT
this.logger.info('Processing project', { projectId });
```

## 📋 Checklist for New Code

- [ ] All imports use `.js` extensions for relative paths
- [ ] Use `import type` for type-only imports
- [ ] Follow naming conventions (camelCase, PascalCase)
- [ ] Use structured logging with context
- [ ] Throw sprror types with context
- [ ] Use async/await (not .then())
- [ ] Add types for all function parameters and returns
- [ ] Write tests in `src/tests/unit/`
- [ ] Wire new dependencies in `src/composition/container.ts`
- [ ] Follow hexagonal architecture (ports in core, adapters in infra)

## 🎯 Design Principles

1. **Idempotency**: Project IDs are deterministic (SHA-256 of GitHub URL)
2. **Observability**: Use correlation IDs and structured logging
3. **Testability**: Core logic has zero infrastructure dependencies
4. **Modularity**: Clear boundaries between layers
5. **Type Safety**: Strict TypeScript with comprehensive checking

---

**Built with ❤️ using Hexagonal Architecture**
