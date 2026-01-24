/**
 * index.ts
 * 
 * 核心模块导出 - 统一导出核心领域层的所有内容
 * 
 * 核心层（Core）是六边形架构的中心：
 * - 包含业务实体、端口接口和用例
 * - 不依赖任何外部框架或库
 * - 定义系统的业务规则和领域模型
 */

export * from './entities/index.js';
export * from './errors/index.js';
export * from './ports/index.js';
