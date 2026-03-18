// ============================================================
//  LIA CLAW — ProviderFactory (Factory Pattern)
//  src/providers/ProviderFactory.ts
// ============================================================

import { ILlmProvider } from '../types';
import { GeminiProvider } from './GeminiProvider';
import { DeepSeekProvider } from './DeepSeekProvider';
import { GroqProvider } from './GroqProvider';
import { OllamaProvider } from './OllamaProvider';
import { ClaudeProvider } from './ClaudeProvider';
import { OpenAIProvider } from './OpenAIProvider';
import { TogetherAIProvider } from './TogetherAIProvider';
import { PollinationsProvider } from './PollinationsProvider';
import dotenv from 'dotenv';




dotenv.config();

import { prisma } from '../lib/prisma';

type ProviderName = 'gemini' | 'deepseek' | 'groq' | 'openai' | 'claude' | 'ollama' | 'together' | 'pollinations';


/**
 * Factory responsável por instanciar e cachear providers de LLM.
 * Suporta troca dinâmica via variável de ambiente ACTIVE_PROVIDER.
 */
export class ProviderFactory {
    private static cache: Map<string, ILlmProvider> = new Map();

    /**
     * Retorna o provider ativo configurado no .env.
     * Usa fallback para gemini se não configurado.
     */
    public static getActiveProvider(): ILlmProvider {
        const providerName = (process.env.ACTIVE_PROVIDER || 'gemini') as ProviderName;
        return ProviderFactory.getProvider(providerName);
    }

    /**
     * Retorna um provider baseado no registro do banco de dados (AIProvider).
     */
    public static async getProviderById(id: string): Promise<ILlmProvider> {
        const dbProvider = await prisma.aIProvider.findUnique({ where: { id } });
        if (!dbProvider) throw new Error(`[ProviderFactory] AIProvider ${id} não encontrado.`);

        const type = dbProvider.type.toLowerCase() as any;
        console.log(`[🔍 Debug] Using Provider: ${id} (${type}), Key start: ${dbProvider.apiKey.substring(0, 10)}...`);
        return ProviderFactory.getProvider(type, { 
            apiKey: dbProvider.apiKey, 
            model: dbProvider.model,
            baseUrl: (dbProvider as any).baseUrl
        });
    }


    /**
     * Retorna um provider específico por nome.
     */
    public static getProvider(name: ProviderName, options?: { apiKey?: string, model?: string, baseUrl?: string }): ILlmProvider {

        const cacheKey = `${name}:${options?.model || 'default'}:${options?.baseUrl || 'default'}:${options?.apiKey?.substring(0, 8) || 'env'}`;

        if (ProviderFactory.cache.has(cacheKey)) {
            return ProviderFactory.cache.get(cacheKey)!;
        }

        let provider: ILlmProvider;

        try {
            switch (name) {
                case 'gemini':
                    provider = new GeminiProvider();
                    break;
                case 'deepseek':
                    provider = new DeepSeekProvider();
                    break;
                case 'groq':
                    provider = new GroqProvider(options);
                    break;
                case 'openai':
                    provider = new OpenAIProvider(options);
                    break;

                case 'claude':
                    provider = new ClaudeProvider(options);
                    break;
                case 'ollama':

                    provider = new OllamaProvider(options);
                    break;
                case 'together':
                    provider = new TogetherAIProvider(options);
                    break;
                case 'pollinations':
                    provider = new PollinationsProvider();
                    break;
                default:

                    throw new Error(`[ProviderFactory] Provider desconhecido: ${String(name)}`);
            }

            ProviderFactory.cache.set(cacheKey, provider);
            return provider;
        } catch (error) {
            console.error(`[ProviderFactory] Falha ao instanciar ${name}:`, error);
            throw error;
        }
    }

    /**
     * Tenta executar uma função usando o provider principal e fallback se necessário.
     */
    public static async withAutomaticFallback(
        agentId: string,
        fn: (provider: ILlmProvider) => Promise<any>
    ): Promise<any> {
        const agent = await prisma.agent.findUnique({
            where: { id: agentId },
            include: { aiProvider: true, fallbackProvider: true, agency: true }
        }) as any;

        if (!agent) throw new Error("Agente não encontrado.");

        const providersToTry = [];
        
        // 1. Provider Principal do Agente
        providersToTry.push(agent.aiProviderId);

        // 2. Fallback Específico do Agente
        if (agent.fallbackProviderId) {
            providersToTry.push(agent.fallbackProviderId);
        }

        // 3. Provider Padrão da Agência (se não for um dos acima)
        if (agent.agency?.standardProviderId && !providersToTry.includes(agent.agency.standardProviderId)) {
            providersToTry.push(agent.agency.standardProviderId);
        }

        // 4. Global Fallback (Groq Mixtral como último recurso se não estiver na lista)
        // Note: Aqui poderíamos adicionar um ID fixo ou constante

        let lastError: Error | null = null;
        let attempt = 0;
        for (const providerId of providersToTry) {
            attempt++;
            try {
                const provider = await ProviderFactory.getProviderById(providerId);
                
                // Se for a primeira tentativa (geralmente Groq/Nuvem) e demorar > 12s, 
                // consideramos como "demorando demais" e passamos para o próximo (geralmente Ollama/Local).
                if (attempt === 1 && providersToTry.length > 1) {
                    return await Promise.race([
                        fn(provider),
                        new Promise((_, reject) => 
                            setTimeout(() => reject(new Error('PROVIDER_TIMEOUT')), 12000)
                        )
                    ]);
                }

                return await fn(provider);
            } catch (e: any) {
                const isTimeout = e.message === 'PROVIDER_TIMEOUT';
                const msg = isTimeout ? 'tempo de resposta excedido' : e.message;
                console.warn(`[🛡️ Fallback] Tentativa ${attempt} (${providerId}) falhou: ${msg}. Tentando próximo...`);
                lastError = e;
            }
        }
        
        // 5. Ollama (Offline Fallback) — Se o hardware permitir
        try {
            console.log(`[🛡️  Local Fallback] Tentando Ollama Desktop...`);
            const p = new OllamaProvider();
            return await fn(p);
        } catch (e) {
            // Se o Ollama não estiver rodando ou falhar
        }
        
        // 6. Pollinations (O Redentor) — Sempre grátis, sem chave
        try {
            console.log(`[🛡️  Ultimate Fallback] Tentando Pollinations AI...`);
            const p = new PollinationsProvider();
            return await fn(p);
        } catch (e) {
            // Se até o Pollinations falhar...
        }

        throw lastError || new Error("Todos os providers falharam.");
    }

    /**
     * Limpa o cache de providers (útil para hot-reload).
     */
    public static clearCache(): void {
        ProviderFactory.cache.clear();
    }
}
