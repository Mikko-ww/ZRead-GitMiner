import { AppError } from './AppError.js';

export class ValidationError extends AppError {
  readonly code = 'VALIDATION_ERROR';
  
  constructor(message: string, public readonly errors: Record<string, string[]>) {
    super(message, 400, { errors });
  }
}
