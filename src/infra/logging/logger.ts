/**
 * logger.ts
 * 
 * 结构化日志模块 - 提供统一的日志记录功能
 * 
 * 主要职责：
 * - 提供结构化的 JSON 日志输出
 * - 支持日志级别过滤
 * - 支持上下文传递（关联 ID、项目 ID 等）
 * - 支持子日志记录器（继承父上下文）
 * 
 * 设计说明：
 * - 使用 JSON 格式便于日志聚合和分析
 * - 关联 ID（correlationId）用于跟踪请求链路
 * - 子日志记录器用于在不同模块间传递上下文
 */

import { nanoid } from 'nanoid';

/**
 * 日志级别类型
 */
export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

/**
 * 日志上下文接口
 * 
 * 包含请求跟踪和业务相关的上下文信息
 */
export interface LogContext {
  /** 关联 ID - 用于跟踪请求链路 */
  correlationId?: string;
  
  /** 任务 ID */
  jobId?: string;
  
  /** 项目 ID */
  projectId?: string;
  
  /** URL */
  url?: string;
  
  /** 其他自定义字段 */
  [key: string]: any;
}

/**
 * 日志记录器接口
 */
export interface Logger {
  /** 调试日志 */
  debug(message: string, context?: LogContext): void;
  
  /** 信息日志 */
  info(message: string, context?: LogContext): void;
  
  /** 警告日志 */
  warn(message: string, context?: LogContext): void;
  
  /** 错误日志 */
  error(message: string, error?: Error, context?: LogContext): void;
  
  /** 创建子日志记录器（继承父上下文） */
  child(context: LogContext): Logger;
}

/**
 * 控制台日志记录器实现
 * 
 * 输出 JSON 格式的结构化日志到标准输出
 */
class ConsoleLogger implements Logger {
  constructor(
    private level: LogLevel,
    private baseContext: LogContext = {}
  ) {}

  /**
   * 判断是否应该记录该级别的日志
   */
  private shouldLog(level: LogLevel): boolean {
    const levels: LogLevel[] = ['debug', 'info', 'warn', 'error'];
    return levels.indexOf(level) >= levels.indexOf(this.level);
  }

  /**
   * 记录日志
   */
  private log(level: LogLevel, message: string, context?: LogContext, error?: Error): void {
    if (!this.shouldLog(level)) return;

    const timestamp = new Date().toISOString();
    const mergedContext = { ...this.baseContext, ...context };
    const logEntry = {
      timestamp,
      level,
      message,
      ...mergedContext,
      ...(error && { error: { message: error.message, stack: error.stack } }),
    };


    // console 判断是否存在对应等级函数，如果存在的话
    if (console[level]) {
      console[level](JSON.stringify(logEntry));
    } else {
      console.log(JSON.stringify(logEntry));
    }

  }


  debug(message: string, context?: LogContext): void {
    this.log('debug', message, context);
  }

  info(message: string, context?: LogContext): void {
    this.log('info', message, context);
  }

  warn(message: string, context?: LogContext): void {
    this.log('warn', message, context);
  }

  error(message: string, error?: Error, context?: LogContext): void {
    this.log('error', message, context, error);
  }

  child(context: LogContext): Logger {
    return new ConsoleLogger(this.level, { ...this.baseContext, ...context });
  }
}

/**
 * 创建日志记录器
 * 
 * @param level - 日志级别
 * @returns 日志记录器实例
 */
export function createLogger(level: LogLevel = 'info'): Logger {
  return new ConsoleLogger(level);
}

/**
 * 生成关联 ID
 * 
 * 用于跟踪请求链路
 * 
 * @returns 唯一的关联 ID
 */
export function generateCorrelationId(): string {
  return nanoid();
}
