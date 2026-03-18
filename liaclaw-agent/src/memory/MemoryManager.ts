// ============================================================
//  LIA CLAW — MemoryManager (Facade)
//  src/memory/MemoryManager.ts
// ============================================================

import { DatabaseSingleton } from './database';
import { ConversationRepository } from './ConversationRepository';
import { MessageRepository } from './MessageRepository';
import { Message, Conversation } from '../types';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Facade que encapsula toda a lógica de persistência de memória do agente.
 * Coordena ConversationRepository e MessageRepository.
 */
export class MemoryManager {
    private readonly db = DatabaseSingleton.getInstance();
    private readonly conversationRepo: ConversationRepository;
    private readonly messageRepo: MessageRepository;
    private readonly windowSize: number;

    constructor() {
        this.conversationRepo = new ConversationRepository(this.db);
        this.messageRepo = new MessageRepository(this.db);
        this.windowSize = parseInt(process.env.MEMORY_WINDOW_SIZE || '20', 10);
    }

    /**
     * Carrega o contexto recente do usuário para o AgentLoop.
     * Retorna: conversa ativa + últimas mensagens.
     */
    public loadContext(
        userId: string,
        provider: string
    ): { conversation: Conversation; messages: Message[] } {
        const conversation = this.conversationRepo.findOrCreate(userId, provider);
        const messages = this.messageRepo.findByConversation(
            conversation.id,
            this.windowSize
        );

        return { conversation, messages };
    }

    /**
     * Persiste uma mensagem do usuário e da IA no banco.
     */
    public saveExchange(
        conversationId: string,
        userMessage: string,
        assistantMessage: string
    ): void {
        this.messageRepo.save(conversationId, { role: 'user', content: userMessage });
        this.messageRepo.save(conversationId, {
            role: 'assistant',
            content: assistantMessage,
        });
        this.conversationRepo.touch(conversationId);
    }

    /**
     * Salva apenas a mensagem do usuário (antes de processar).
     */
    public saveUserMessage(conversationId: string, content: string): void {
        this.messageRepo.save(conversationId, { role: 'user', content });
    }

    /**
     * Salva apenas a resposta do assistente.
     */
    public saveAssistantMessage(conversationId: string, content: string): void {
        this.messageRepo.save(conversationId, { role: 'assistant', content });
        this.conversationRepo.touch(conversationId);
    }

    /**
     * Reseta o contexto (nova conversa) para o usuário.
     */
    public resetContext(userId: string, provider: string): Conversation {
        const oldConv = this.conversationRepo.findOrCreate(userId, provider);
        this.messageRepo.deleteByConversation(oldConv.id);
        return this.conversationRepo.createNew(userId, provider);
    }

    /**
     * Retorna stats de mensagens da conversa atual.
     */
    public getStats(conversationId: string): { messageCount: number } {
        return { messageCount: this.messageRepo.count(conversationId) };
    }
}
