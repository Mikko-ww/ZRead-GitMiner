/**
 * index.ts
 * 
 * 持久化模块导出 - 统一导出所有持久化相关组件
 * 
 * 包含：
 * - 数据库连接管理
 * - 数据库表结构定义
 * - 数据库迁移
 * - 仓储实现
 * - 向量索引实现
 */

export * from './sqlite/connection.js';
export * from './sqlite/schema.js';
export * from './sqlite/migrations.js';
export * from './repositories/ProjectRepositoryImpl.js';
export * from './repositories/ChunkRepository.js';
export * from './vector/VectorIndexImpl.js';
