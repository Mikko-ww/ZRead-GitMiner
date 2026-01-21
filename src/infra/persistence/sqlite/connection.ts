import Database from 'better-sqlite3';
import * as sqliteVec from 'sqlite-vec';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import type { BetterSQLite3Database } from 'drizzle-orm/better-sqlite3';
import type { Logger } from '../../logging/logger.js';

export interface DatabaseConnection {
  db: BetterSQLite3Database;
  sqlite: Database.Database;
  close(): void;
}

export function createDatabaseConnection(
  path: string,
  enableWAL: boolean,
  logger: Logger
): DatabaseConnection {
  logger.info('Initializing SQLite database', { path, enableWAL });

  const sqlite = new Database(path);
  
  if (enableWAL) {
    sqlite.pragma('journal_mode = WAL');
    logger.debug('WAL mode enabled');
  }
  
  sqliteVec.load(sqlite);
  logger.info('sqlite-vec extension loaded');

  const db = drizzle(sqlite);

  return {
    db,
    sqlite,
    close: () => {
      logger.info('Closing database connection');
      sqlite.close();
    },
  };
}
