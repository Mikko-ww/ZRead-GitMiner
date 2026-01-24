#!/usr/bin/env node

/**
 * init-db.ts
 * 
 * 数据库初始化脚本 - 创建 SQLite 数据库和表结构
 * 
 * 主要功能：
 * - 创建 SQLite 数据库文件
 * - 加载 sqlite-vec 扩展（向量搜索支持）
 * - 执行数据库迁移脚本创建表结构
 * - 创建向量索引虚拟表
 * - 验证表创建成功
 * 
 * 使用方式：
 * ```bash
 * npm run init-db
 * ```
 * 
 * 注意事项：
 * - 如果数据库已存在，会跳过表创建
 * - 如果 vec_chunks 表不存在，会自动创建
 * - 数据库路径从配置文件读取
 */

import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import Database from 'better-sqlite3';
import * as sqliteVec from 'sqlite-vec';
import { loadConfig } from '../config/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * 表行接口 - 用于类型安全的查询结果
 */
interface TableRow {
  name: string;
}

/**
 * 初始化数据库
 * 
 * 执行流程：
 * 1. 加载配置获取数据库路径
 * 2. 创建数据库连接
 * 3. 加载 sqlite-vec 扩展
 * 4. 检查表是否已存在
 * 5. 执行迁移脚本创建表
 * 6. 创建向量索引虚拟表
 * 7. 验证并关闭连接
 */
async function initDatabase() {
  console.log('🔧 Initializing database...');
  
  try {
    const config = loadConfig();
    const dbPath = config.database.path;
    
    console.log(`📁 Database path: ${dbPath}`);
    
    const db = new Database(dbPath);
    
    sqliteVec.load(db);
    console.log('✅ sqlite-vec extension loaded');
    
    const tables = db.prepare(
      "SELECT name FROM sqlite_master WHERE type='table' AND name='projects'"
    ).all() as TableRow[];
    
    if (tables.length > 0) {
      console.log('✅ Database tables already exist');
      
      const vecTables = db.prepare(
        "SELECT name FROM sqlite_master WHERE type='table' AND name='vec_chunks'"
      ).all() as TableRow[];
      
      if (vecTables.length === 0) {
        console.log('📝 Creating vec_chunks virtual table...');
        db.exec(`
          CREATE VIRTUAL TABLE vec_chunks USING vec0(
            chunk_id TEXT PRIMARY KEY,
            embedding FLOAT[384]
          );
        `);
        console.log('✅ vec_chunks table created');
      }
      
      db.close();
      return;
    }
    
    console.log('📝 Creating database tables...');
    
    const migrationPath = join(__dirname, '../infra/persistence/migrations/0001_init.sql');
    const migrationSQL = readFileSync(migrationPath, 'utf-8');
    
    const statements = migrationSQL
      .split('--> statement-breakpoint')
      .map(s => s.trim())
      .filter(s => s.length > 0);
    
    for (const statement of statements) {
      db.exec(statement);
    }
    
    console.log('✅ Database tables created successfully');
    
    console.log('📝 Creating vec_chunks virtual table...');
    db.exec(`
      CREATE VIRTUAL TABLE vec_chunks USING vec0(
        chunk_id TEXT PRIMARY KEY,
        embedding FLOAT[384]
      );
    `);
    console.log('✅ vec_chunks virtual table created');
    
    const verifyTables = db.prepare(
      "SELECT name FROM sqlite_master WHERE type='table'"
    ).all() as TableRow[];
    
    console.log('📊 Created tables:', verifyTables.map(t => t.name).join(', '));
    
    db.close();
    console.log('✨ Database initialization complete!');
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('❌ Database initialization failed:', errorMessage);
    process.exit(1);
  }
}

initDatabase();
