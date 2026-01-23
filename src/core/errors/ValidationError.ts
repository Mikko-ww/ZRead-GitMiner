/**
 * ValidationError.ts
 * 
 * 输入验证错误定义
 * 
 * 用于表单验证、参数验证等场景
 */

import { AppError } from './AppError.js';

/**
 * 验证错误
 * 
 * 携带详细的字段级错误信息
 */
export class ValidationError extends AppError {
  readonly code = 'VALIDATION_ERROR';
  
  /**
   * @param message - 总体错误消息
   * @param errors - 字段级错误映射 { fieldName: [error1, error2] }
   */
  constructor(message: string, public readonly errors: Record<string, string[]>) {
    super(message, 400, { errors });
  }
}
