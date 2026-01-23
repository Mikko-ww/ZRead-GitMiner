/**
 * connection.ts
 * 
 * SQLite 数据库连接管理
 * 
 * 主要职责：
 * - 创建和配置 SQLite 数据库连接
 * - 加载 sqlite-vec 扩展（向量搜索支持）
 * - 配置 WAL 模式（提升并发性能）
 * - 集成 Drizzle ORM
 * 
 * 技术细节：
 * - 使用 better-sqlite3（同步 API，性能更好）
 * - WAL 模式允许读写并发
 * - sqlite-vec 提供向量相似度搜索
 */

import Database from 'better-sqlite3';
import * as sqliteVec from 'sqlite-vec';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import type { BetterSQLite3Database } from 'drizzle-orm/better-sqlite3';
import type { Logger } from '../../logging/logger.js';

/**
 * 数据库连接接口
 */
export interface DatabaseConnection {
  /** Drizzle ORM 实例 */
  db: BetterSQLite3Database;
  
  /** 原始 SQLite 连接 */
  sqlite: Database.Database;
  
  /** 关闭连接 */
  close(): void;
}

/**
 * 创建数据库连接
 * 
 * @param path - 数据库文件路径
 * @param enableWAL - 是否启用 WAL 模式
 * @param logger - 日志记录器
 * @returns 数据库连接对象
 */
export function createDatabaseConnection(
  path: string,
  enableWAL: boolean,
  logger: Logger
): DatabaseConnection {
  logger.info('Initializing SQLite database', { path, enableWAL });

  const sqlite = new Database(path);
  
  if (enableWAL) {
    sqlite.pragma('journal_mode = WAL');
    logger.debug('WAL mode enabled');
  }
  
  sqliteVec.load(sqlite);
  logger.info('sqlite-vec extension loaded');

  const db = drizzle(sqlite);

  return {
    db,
    sqlite,
    close: () => {
      logger.info('Closing database connection');
      sqlite.close();
    },
  };
}
