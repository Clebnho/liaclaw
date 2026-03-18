// ============================================================
//  LIA CLAW — ConversationRepository
//  src/memory/ConversationRepository.ts
// ============================================================

import Database from 'better-sqlite3';
import { v4 as uuidv4 } from 'uuid';
import { Conversation } from '../types';

export class ConversationRepository {
    constructor(private readonly db: Database.Database) { }

    /**
     * Busca ou cria uma conversa para o userId.
     * Sempre retorna a conversa mais recente do usuário.
     */
    public findOrCreate(userId: string, provider: string): Conversation {
        const existing = this.db
            .prepare(
                `SELECT * FROM conversations WHERE user_id = ? ORDER BY updated_at DESC LIMIT 1`
            )
            .get(userId) as Record<string, string> | undefined;

        if (existing) {
            return {
                id: existing.id,
                userId: existing.user_id,
                provider: existing.provider,
                createdAt: new Date(existing.created_at),
                updatedAt: new Date(existing.updated_at),
            };
        }

        const id = uuidv4();
        this.db
            .prepare(
                `INSERT INTO conversations (id, user_id, provider) VALUES (?, ?, ?)`
            )
            .run(id, userId, provider);

        return {
            id,
            userId,
            provider,
            createdAt: new Date(),
            updatedAt: new Date(),
        };
    }

    /**
     * Atualiza o timestamp de updated_at da conversa (mantém ativa).
     */
    public touch(conversationId: string): void {
        this.db
            .prepare(
                `UPDATE conversations SET updated_at = CURRENT_TIMESTAMP WHERE id = ?`
            )
            .run(conversationId);
    }

    /**
     * Cria uma nova conversa para o usuário (reset de contexto).
     */
    public createNew(userId: string, provider: string): Conversation {
        const id = uuidv4();
        this.db
            .prepare(
                `INSERT INTO conversations (id, user_id, provider) VALUES (?, ?, ?)`
            )
            .run(id, userId, provider);

        return { id, userId, provider, createdAt: new Date(), updatedAt: new Date() };
    }
}
