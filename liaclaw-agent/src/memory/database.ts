// ============================================================
//  LIA CLAW — Database Singleton (better-sqlite3)
//  src/memory/database.ts
// ============================================================

import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Singleton para conexão com o banco SQLite local.
 * Garante que apenas uma instância do DB é mantida durante a execução.
 */
export class DatabaseSingleton {
    private static instance: Database.Database | null = null;

    private constructor() { }

    public static getInstance(): Database.Database {
        if (!DatabaseSingleton.instance) {
            const dbPath = process.env.DB_PATH || './data/liaclaw.db';
            const resolvedPath = path.resolve(dbPath);
            const dir = path.dirname(resolvedPath);

            // Garante que o diretório exista
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
            }

            DatabaseSingleton.instance = new Database(resolvedPath);

            // WAL mode para melhor performance e segurança
            DatabaseSingleton.instance.pragma('journal_mode = WAL');
            DatabaseSingleton.instance.pragma('foreign_keys = ON');

            // Inicializa as tabelas
            DatabaseSingleton.initializeTables(DatabaseSingleton.instance);

            console.log(`[🗄️  DB] Conectado: ${resolvedPath}`);
        }

        return DatabaseSingleton.instance;
    }

    private static initializeTables(db: Database.Database): void {
        db.exec(`
      CREATE TABLE IF NOT EXISTS conversations (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        provider TEXT NOT NULL DEFAULT 'gemini',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        conversation_id TEXT NOT NULL,
        role TEXT NOT NULL CHECK(role IN ('user', 'assistant', 'system', 'tool')),
        content TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_messages_conversation 
        ON messages(conversation_id, created_at DESC);

      CREATE INDEX IF NOT EXISTS idx_conversations_user 
        ON conversations(user_id, updated_at DESC);
    `);

        console.log('[🗄️  DB] Tabelas inicializadas com sucesso.');
    }

    public static close(): void {
        if (DatabaseSingleton.instance) {
            DatabaseSingleton.instance.close();
            DatabaseSingleton.instance = null;
            console.log('[🗄️  DB] Conexão encerrada.');
        }
    }
}
