/**
 * AppError.ts
 * 
 * 应用错误基类 - 所有业务错误的基础类
 * 
 * 主要职责：
 * - 提供统一的错误结构
 * - 区分操作性错误和编程错误
 * - 携带错误上下文信息
 * - 支持 HTTP 状态码映射
 * 
 * 设计说明：
 * - 抽象类，不能直接实例化
 * - 所有子类必须定义唯一的错误码
 * - isOperational 标记用于区分可恢复的业务错误
 * - context 字段用于携带额外的调试信息
 */

/**
 * 应用错误基类
 * 
 * 所有业务错误都应继承此类，而不是直接使用 Error
 */
export abstract class AppError extends Error {
  /** 错误码 - 子类必须实现 */
  abstract readonly code: string;
  
  /** HTTP 状态码 */
  readonly statusCode: number;
  
  /** 是否为可操作的业务错误（非编程错误） */
  readonly isOperational: boolean = true;

  /**
   * 构造函数
   * 
   * @param message - 错误消息
   * @param statusCode - HTTP 状态码
   * @param context - 错误上下文（用于调试）
   */
  constructor(message: string, statusCode: number, public readonly context?: Record<string, any>) {
    super(message);
    this.statusCode = statusCode;
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}
