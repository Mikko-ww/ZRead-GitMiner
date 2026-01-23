import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

export const projects = sqliteTable('projects', {
  id: text('id').primaryKey(),
  githubUrl: text('github_url').notNull().unique(),
  zreadUrl: text('zread_url').notNull(),
  title: text('title').notNull(),
  description: text('description').notNull(),
  summary: text('summary'),
  rawHtml: text('raw_html').notNull(),
  markdown: text('markdown').notNull(),
  contentChecksum: text('content_checksum').notNull().unique(),
  
  metadata: text('metadata', { mode: 'json' }).notNull().$type<{
    stars?: number;
    forks?: number;
    language?: string;
    topics?: string[];
    license?: string;
    lastCommit?: string;
  }>(),
  
  scrapedAt: integer('scraped_at', { mode: 'timestamp' }).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).notNull(),
});

export const chunks = sqliteTable('chunks', {
  id: text('id').primaryKey(),
  projectId: text('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  content: text('content').notNull(),
  position: integer('position').notNull(),
  
  metadata: text('metadata', { mode: 'json' }).notNull().$type<{
    tokenCount: number;
    headings: string[];
    hasCode: boolean;
    language?: string;
  }>(),
});

export const createVectorTableSQL = `
  CREATE VIRTUAL TABLE IF NOT EXISTS vec_chunks USING vec0(
    chunk_id TEXT PRIMARY KEY,
    embedding FLOAT[384]
  );
`;
