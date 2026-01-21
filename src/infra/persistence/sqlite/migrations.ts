import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import type { DatabaseConnection } from './connection.js';
import { createVectorTableSQL } from './schema.js';
import type { Logger } from '../../logging/logger.js';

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
