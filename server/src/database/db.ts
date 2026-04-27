import Database from 'better-sqlite3';
import path from 'path';
import { applySchema } from './schema';

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '../../taskflow.db');

let db: Database.Database;

export function getDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    applySchema(db);
  }
  return db;
}

export function closeDb(): void {
  if (db) {
    db.close();
    db = undefined as unknown as Database.Database;
  }
}
