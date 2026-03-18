// ============================================================
//  LIA CLAW — AgentLoop (ReAct Engine)
//  src/core/AgentLoop.ts
// ============================================================

import { ILlmProvider, Message, AgentLoopOptions, AgentLoopResult } from '../types';
import { ToolRegistry } from '../tools/ToolRegistry';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Motor de raciocínio central do LIA CLAW.
 * Implementa o padrão ReAct: Thought → Action → Observation → Answer
 *
 * O loop corre até:
 * - O LLM retornar uma "Resposta Final" (isFinished = true)
 * - Atingir MAX_ITERATIONS (limitador de segurança)
 */
export class AgentLoop {
    private readonly provider: ILlmProvider;
    private readonly toolRegistry: ToolRegistry;
    private readonly maxIterations: number;

    constructor(provider: ILlmProvider, toolRegistry: ToolRegistry) {
        this.provider = provider;
        this.toolRegistry = toolRegistry;
        this.maxIterations = parseInt(process.env.MAX_ITERATIONS || '5', 10);
    }

    /**
     * Executa o loop de raciocínio ReAct completo.
     */
    public async run(options: AgentLoopOptions): Promise<AgentLoopResult> {
        const { systemPrompt, messages, skillContent } = options;

        // Constrói o System Prompt final
        const finalSystemPrompt = this.buildSystemPrompt(systemPrompt, skillContent);

        // Cópia mutável das mensagens para o loop
        const loopMessages: Message[] = [...messages];

        let iterations = 0;
        let finalResponse = '';
        let totalUsage = { promptTokens: 0, completionTokens: 0, totalTokens: 0 };

        console.log(`\n${'='.repeat(60)}`);
        console.log(`[🔄 AgentLoop] Iniciando com provider: ${this.provider.name}`);
        console.log(`[🔄 AgentLoop] Max iterações: ${this.maxIterations}`);
        console.log(`[🔄 AgentLoop] Tools disponíveis: [${this.toolRegistry.listTools().join(', ')}]`);
        console.log(`${'='.repeat(60)}\n`);

        while (iterations < this.maxIterations) {
            iterations++;
            console.log(`\n--- Iteração ${iterations}/${this.maxIterations} ---`);

            // === THOUGHT: LLM processa o contexto atual ===
            let llmResponse;
            try {
                llmResponse = await this.provider.chat(loopMessages, finalSystemPrompt);
                
                // Acumula uso de tokens
                if (llmResponse.usage) {
                    totalUsage.promptTokens += llmResponse.usage.promptTokens;
                    totalUsage.completionTokens += llmResponse.usage.completionTokens;
                    totalUsage.totalTokens += llmResponse.usage.totalTokens;
                }
            } catch (error) {
                const err = error as Error;
                console.error(`[🔄 AgentLoop] Erro no LLM:`, err.message);
                throw err; // Repropaga para o withAutomaticFallback tratar
            }

            console.log(`[💭 Thought] ${llmResponse.content.substring(0, 200)}...`);

            // === ANSWER: LLM retornou resposta final (sem tool call) ===
            if (llmResponse.isFinished || !llmResponse.toolCall) {
                finalResponse = llmResponse.content;
                console.log(`[✅ Answer] Resposta final obtida em ${iterations} iteração(ões).`);
                break;
            }

            // === ACTION: LLM pediu para usar uma ferramenta ===
            const { name, args } = llmResponse.toolCall;
            console.log(`[⚡ Action] Tool call: ${name}`, JSON.stringify(args));

            if (options.onProgress) {
                await options.onProgress(`🛠️ Executando: ${name}...`);
            }

            // Adiciona o "pensamento" da IA ao array
            loopMessages.push({ role: 'assistant', content: llmResponse.content });

            // === OBSERVATION: Executa a ferramenta e obtém resultado ===
            const toolResult = await this.toolRegistry.execute(name, args, options.context);
            console.log(`[👁️  Observation] ${toolResult.output.substring(0, 200)}`);

            // Injeta a observação como mensagem "user" (role tool)
            loopMessages.push({
                role: 'tool',
                content: `[Resultado da ferramenta "${name}"]: ${toolResult.output}`,
            });
        }

        // === MAX_ITERATIONS atingido ===
        if (!finalResponse) {
            console.warn(`[🔄 AgentLoop] MAX_ITERATIONS (${this.maxIterations}) atingido.`);
            finalResponse = `Desculpe, não consegui concluir sua solicitação dentro do limite de ${this.maxIterations} iterações. Por favor, tente reformular sua pergunta.`;
        }

        console.log(`\n${'='.repeat(60)}`);
        console.log(`[🔄 AgentLoop] Concluído em ${iterations} iteração(ões).`);
        console.log(`${'='.repeat(60)}\n`);

        return { finalResponse, iterations, usage: totalUsage };
    }

    /**
     * Constrói o System Prompt final combinando instruções base,
     * ferramentas disponíveis e conteúdo da skill ativa.
     */
    private buildSystemPrompt(basePrompt: string, skillContent?: string): string {
        const parts: string[] = [];

        // System prompt base
        parts.push(basePrompt);

        // Ferramentas disponíveis
        const toolsSection = this.toolRegistry.generateSystemPromptSection();
        if (toolsSection) {
            parts.push(toolsSection);
        }

        // Conteúdo da skill ativa (Runtime Injection)
        if (skillContent) {
            parts.push(`## Skill Ativa\n\n${skillContent}`);
        }

        return parts.join('\n\n---\n\n');
    }
}
