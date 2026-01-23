#!/usr/bin/env node

import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import Database from 'better-sqlite3';
import * as sqliteVec from 'sqlite-vec';
import { loadConfig } from '../config/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

interface TableRow {
  name: string;
}

async function initDatabase() {
  console.log('🔧 Initializing database...');
  
  try {
    const config = loadConfig();
    const dbPath = config.database.path;
    
    console.log(`📁 Database path: ${dbPath}`);
    
    const db = new Database(dbPath);
    
    sqliteVec.load(db);
    console.log('✅ sqlite-vec extension loaded');
    
    const tables = db.prepare(
      "SELECT name FROM sqlite_master WHERE type='table' AND name='projects'"
    ).all() as TableRow[];
    
    if (tables.length > 0) {
      console.log('✅ Database tables already exist');
      
      const vecTables = db.prepare(
        "SELECT name FROM sqlite_master WHERE type='table' AND name='vec_chunks'"
      ).all() as TableRow[];
      
      if (vecTables.length === 0) {
        console.log('📝 Creating vec_chunks virtual table...');
        db.exec(`
          CREATE VIRTUAL TABLE vec_chunks USING vec0(
            chunk_id TEXT PRIMARY KEY,
            embedding FLOAT[384]
          );
        `);
        console.log('✅ vec_chunks table created');
      }
      
      db.close();
      return;
    }
    
    console.log('📝 Creating database tables...');
    
    const migrationsDir = join(__dirname, '../infra/persistence/migrations');
    const migrationFiles = ['0001_init.sql', '0002_add_summary.sql'];
    
    for (const migrationFile of migrationFiles) {
      const migrationPath = join(migrationsDir, migrationFile);
      const migrationSQL = readFileSync(migrationPath, 'utf-8');
      
      const statements = migrationSQL
        .split('--> statement-breakpoint')
        .map(s => s.trim())
        .filter(s => s.length > 0);
      
      for (const statement of statements) {
        db.exec(statement);
      }
      
      console.log(`✅ Applied migration: ${migrationFile}`);
    }
    
    console.log('✅ Database tables created successfully');
    
    console.log('📝 Creating vec_chunks virtual table...');
    db.exec(`
      CREATE VIRTUAL TABLE vec_chunks USING vec0(
        chunk_id TEXT PRIMARY KEY,
        embedding FLOAT[384]
      );
    `);
    console.log('✅ vec_chunks virtual table created');
    
    const verifyTables = db.prepare(
      "SELECT name FROM sqlite_master WHERE type='table'"
    ).all() as TableRow[];
    
    console.log('📊 Created tables:', verifyTables.map(t => t.name).join(', '));
    
    db.close();
    console.log('✨ Database initialization complete!');
    
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('❌ Database initialization failed:', errorMessage);
    process.exit(1);
  }
}

initDatabase();
