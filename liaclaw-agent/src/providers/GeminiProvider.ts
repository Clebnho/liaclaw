// ============================================================
//  LIA CLAW — GeminiProvider
//  src/providers/GeminiProvider.ts
// ============================================================

import { GoogleGenerativeAI } from '@google/generative-ai';
import { ILlmProvider, Message, LlmResponse, ToolCall } from '../types';

export class GeminiProvider implements ILlmProvider {
    public readonly name = 'gemini';
    private readonly client: GoogleGenerativeAI;
    private readonly modelName: string;

    constructor() {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey || apiKey === 'your_gemini_api_key_here') {
            throw new Error('[GeminiProvider] GEMINI_API_KEY não configurada no .env');
        }
        this.client = new GoogleGenerativeAI(apiKey);
        this.modelName = 'gemini-2.0-flash';
    }

    public async chat(messages: Message[], systemPrompt: string): Promise<LlmResponse> {
        const model = this.client.getGenerativeModel({
            model: this.modelName,
            systemInstruction: systemPrompt,
        });

        // Converte mensagens para o formato Gemini
        const history = messages
            .filter((m) => m.role !== 'system')
            .slice(0, -1) // exclui a última (será o input)
            .map((m) => ({
                role: m.role === 'assistant' ? 'model' : 'user',
                parts: [{ text: m.content }],
            }));

        const lastMessage = messages[messages.length - 1];
        const chat = model.startChat({ history });

        const result = await chat.sendMessage(lastMessage?.content ?? '');
        const response = result.response;
        const text = response.text();

        // Extrai metadados de uso (tokens)
        const usage = response.usageMetadata ? {
            promptTokens: response.usageMetadata.promptTokenCount || 0,
            completionTokens: response.usageMetadata.candidatesTokenCount || 0,
            totalTokens: response.usageMetadata.totalTokenCount || 0
        } : undefined;

        // Verifica se o LLM retornou um tool call em JSON
        const toolCall = this.extractToolCall(text);

        return {
            content: text,
            toolCall: toolCall ?? undefined,
            isFinished: !toolCall,
            usage
        };
    }

    public async getEmbedding(text: string): Promise<number[]> {
        const model = this.client.getGenerativeModel({ model: 'text-embedding-004' });
        const result = await model.embedContent(text);
        return Array.from(result.embedding.values);
    }

    /**
     * Tenta extrair um tool call do texto da resposta.
     * Formato esperado: ```json\n{"tool": "name", "args": {...}}\n```
     */
    private extractToolCall(text: string): ToolCall | null {
        try {
            const match = text.match(/```json\s*([\s\S]*?)\s*```/);
            if (!match) return null;

            const parsed = JSON.parse(match[1]);
            if (parsed.tool && typeof parsed.tool === 'string') {
                return { name: parsed.tool, args: parsed.args ?? {} };
            }
        } catch {
            // JSON inválido — não é um tool call
        }
        return null;
    }
}
