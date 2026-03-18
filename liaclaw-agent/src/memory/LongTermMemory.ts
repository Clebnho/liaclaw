import { prisma } from '../lib/prisma';
import { ILlmProvider } from '../types';

export class LongTermMemory {
    constructor(private provider: ILlmProvider) {}

    /**
     * Adiciona um novo pensamento ou fato à memória de longo prazo.
     */
    public async add(agencyId: string, content: string, userId?: string, metadata?: any) {
        let embedding: number[] | undefined;
        
        if (this.provider.getEmbedding) {
            try {
                embedding = await this.provider.getEmbedding(content);
            } catch (error) {
                console.warn('[🧠 Memory] Falha ao gerar embedding:', error);
            }
        }

        return await prisma.memory.create({
            data: {
                agencyId,
                userId,
                content,
                metadata: {
                    ...metadata,
                    embedding_fallback: embedding // Armazena aqui enquanto pgvector não está ativo
                }
            }
        });
    }

    /**
     * Busca memórias relevantes. 
     * Por enquanto faz busca por texto simples (LIKE) já que pgvector está pendente.
     */
    public async search(agencyId: string, query: string, limit = 5) {
        // Implementação simplificada enquanto pgvector não está ativo
        // No futuro, usaríamos raw query para busca vetorial
        return await prisma.memory.findMany({
            where: {
                agencyId,
                content: {
                    contains: query,
                    mode: 'insensitive'
                }
            },
            take: limit,
            orderBy: {
                createdAt: 'desc'
            }
        });
    }
}
