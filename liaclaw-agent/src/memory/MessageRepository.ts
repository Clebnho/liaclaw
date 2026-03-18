// ============================================================
//  LIA CLAW — MessageRepository
//  src/memory/MessageRepository.ts
// ============================================================

import Database from 'better-sqlite3';
import { Message } from '../types';

export class MessageRepository {
    constructor(private readonly db: Database.Database) { }

    /**
     * Salva uma mensagem no banco de dados.
     */
    public save(conversationId: string, message: Message): void {
        this.db
            .prepare(
                `INSERT INTO messages (conversation_id, role, content) VALUES (?, ?, ?)`
            )
            .run(conversationId, message.role, message.content);
    }

    /**
     * Recupera as últimas N mensagens de uma conversa (janela de memória).
     */
    public findByConversation(conversationId: string, limit: number = 20): Message[] {
        const rows = this.db
            .prepare(
                `SELECT role, content FROM messages 
         WHERE conversation_id = ? 
         ORDER BY created_at DESC 
         LIMIT ?`
            )
            .all(conversationId, limit) as Array<{ role: string; content: string }>;

        // Inverte para ordem cronológica (ASC)
        return rows.reverse().map((row) => ({
            role: row.role as Message['role'],
            content: row.content,
        }));
    }

    /**
     * Deleta todas as mensagens de uma conversa (reset de contexto).
     */
    public deleteByConversation(conversationId: string): void {
        this.db
            .prepare(`DELETE FROM messages WHERE conversation_id = ?`)
            .run(conversationId);
    }

    /**
     * Conta o número de mensagens em uma conversa.
     */
    public count(conversationId: string): number {
        const result = this.db
            .prepare(`SELECT COUNT(*) as cnt FROM messages WHERE conversation_id = ?`)
            .get(conversationId) as { cnt: number };
        return result.cnt;
    }
}
