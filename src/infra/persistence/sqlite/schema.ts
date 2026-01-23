/**
 * schema.ts
 * 
 * 数据库表结构定义 - 使用 Drizzle ORM
 * 
 * 主要职责：
 * - 定义项目表（projects）结构
 * - 定义文本块表（chunks）结构
 * - 定义向量表（vec_chunks）创建 SQL
 * 
 * 设计说明：
 * - 使用 Drizzle ORM 的类型安全 schema 定义
 * - metadata 字段使用 JSON 模式存储复杂数据
 * - 时间戳使用 Unix 时间戳（秒）
 * - 向量表使用 sqlite-vec 的虚拟表
 */

import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

/**
 * 项目表
 * 
 * 存储从 GitHub/zread.ai 抓取的项目信息
 */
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

/**
 * 文本块表
 * 
 * 存储 RAG 系统的文本分块数据
 */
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

/**
 * 向量表创建 SQL
 * 
 * 使用 sqlite-vec 扩展创建虚拟表
 * - chunk_id: 文本块 ID（外键）
 * - embedding: 384 维向量（all-MiniLM-L6-v2 模型）
 */
export const createVectorTableSQL = `
  CREATE VIRTUAL TABLE IF NOT EXISTS vec_chunks USING vec0(
    chunk_id TEXT PRIMARY KEY,
    embedding FLOAT[384]
  );
`;
