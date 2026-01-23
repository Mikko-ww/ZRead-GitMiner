/**
 * PersistenceError.ts
 * 
 * 数据持久化相关错误定义
 * 
 * 错误类型：
 * - PersistenceError: 通用持久化错误
 * - DuplicateEntryError: 重复条目错误（违反唯一约束）
 * - NotFoundError: 实体未找到错误
 */

import { AppError } from './AppError.js';

/**
 * 通用持久化错误
 * 
 * 用于数据库操作失败等场景
 */
export class PersistenceError extends AppError {
  readonly code = 'PERSISTENCE_ERROR';

  constructor(message: string, context?: Record<string, any>) {
    super(message, 500, context);
  }
}

/**
 * 重复条目错误
 * 
 * 当尝试插入重复的唯一键时抛出
 */
export class DuplicateEntryError extends AppError {
  readonly code = 'DUPLICATE_ENTRY';
  
  constructor(entity: string, key: string) {
    super(`Duplicate ${entity} with key: ${key}`, 409, { entity, key });
  }
}

/**
 * 实体未找到错误
 * 
 * 当查询的实体不存在时抛出
 */
export class NotFoundError extends AppError {
  readonly code = 'NOT_FOUND';
  
  constructor(entity: string, id: string) {
    super(`${entity} not found: ${id}`, 404, { entity, id });
  }
}
