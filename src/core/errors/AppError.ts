export abstract class AppError extends Error {
  abstract readonly code: string;
  readonly statusCode: number;
  readonly isOperational: boolean = true;

  constructor(message: string, statusCode: number, public readonly context?: Record<string, any>) {
    super(message);
    this.statusCode = statusCode;
    this.name = this.constructor.name;
    Error.captureStackTrace(this, this.constructor);
  }
}
