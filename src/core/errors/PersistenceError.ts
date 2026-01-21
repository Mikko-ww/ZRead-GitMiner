import { AppError } from './AppError.js';

export class PersistenceError extends AppError {
  readonly code = 'PERSISTENCE_ERROR';

  constructor(message: string, context?: Record<string, any>) {
    super(message, 500, context);
  }
}

export class DuplicateEntryError extends AppError {
  readonly code = 'DUPLICATE_ENTRY';
  
  constructor(entity: string, key: string) {
    super(`Duplicate ${entity} with key: ${key}`, 409, { entity, key });
  }
}

export class NotFoundError extends AppError {
  readonly code = 'NOT_FOUND';
  
  constructor(entity: string, id: string) {
    super(`${entity} not found: ${id}`, 404, { entity, id });
  }
}
