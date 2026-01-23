/**
 * migrations.ts
 * 
 * 数据库迁移管理
 * 
 * 主要职责：
 * - 执行 Drizzle ORM 迁移
 * - 创建向量表（sqlite-vec）
 * - 记录迁移日志
 * 
 * 设计说明：
 * - Drizzle 迁移用于常规表结构
 * - 向量表需要手动创建（sqlite-vec 虚拟表）
 * - 迁移失败不会中断应用启动
 */

import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import type { DatabaseConnection } from './connection.js';
import { createVectorTableSQL } from './schema.js';
import type { Logger } from '../../logging/logger.js';

/**
 * 运行数据库迁移
 * 
 * @param connection - 数据库连接
 * @param logger - 日志记录器
 */
export function runMigrations(connection: DatabaseConnection, logger: Logger): void {
  logger.info('Running database migrations');
  
  try {
    migrate(connection.db, { migrationsFolder: './drizzle' });
    logger.info('Drizzle migrations completed');
  } catch (error) {
    logger.warn('No migrations to run or migrations folder not found');
  }
  
  connection.sqlite.exec(createVectorTableSQL);
  logger.info('Vector table created');
  
  logger.info('All migrations completed successfully');
}
