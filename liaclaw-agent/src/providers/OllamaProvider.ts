// ============================================================
//  LIA CLAW — OllamaProvider
//  src/providers/OllamaProvider.ts
// ============================================================

import axios from 'axios';
import { ILlmProvider, Message, LlmResponse, ToolCall } from '../types';

export class OllamaProvider implements ILlmProvider {
    public readonly name = 'ollama';
    private readonly baseUrl: string;
    private readonly model: string;

    constructor(options?: { baseUrl?: string, model?: string }) {
        this.baseUrl = options?.baseUrl || process.env.OLLAMA_BASE_URL || 'http://localhost:11434/api/chat';
        this.model = options?.model || process.env.OLLAMA_MODEL || 'llama3';
    }

    public async chat(messages: Message[], systemPrompt: string): Promise<LlmResponse> {
        const formattedMessages = [
            { role: 'system', content: systemPrompt },
            ...messages.map(m => ({
                role: m.role === 'tool' ? 'user' : m.role,
                content: String(m.content || '')
            }))
        ];

        try {
            const response = await axios.post(
                this.baseUrl,
                {
                    model: this.model,
                    messages: formattedMessages,
                    stream: false,
                    options: {
                        temperature: 0.7,
                    }
                },
                {
                    timeout: 180000, 
                }
            );

            const text: string = response.data.message?.content ?? '';
            const toolCall = this.extractToolCall(text);

            return {
                content: text,
                toolCall: toolCall ?? undefined,
                isFinished: !toolCall,
            };
        } catch (error: any) {
            console.error(`[Ollama Provider Error]: ${error.message}`);
            throw new Error(`[Ollama Error] Falha na comunicação com o LLM local: ${error.message}`);
        }
    }

    private extractToolCall(text: string): ToolCall | null {
        try {
            const match = text.match(/```json\s*([\s\S]*?)\s*```/);
            let jsonStr = match ? match[1] : text.trim();

            if (!match) {
                const start = jsonStr.indexOf('{');
                const end = jsonStr.lastIndexOf('}');
                if (start !== -1 && end !== -1 && end > start) {
                    jsonStr = jsonStr.substring(start, end + 1);
                } else {
                    return null;
                }
            }

            const parsed = JSON.parse(jsonStr);
            if (parsed.tool && typeof parsed.tool === 'string') {
                return { name: parsed.tool, args: parsed.args ?? {} };
            }
        } catch {
            // Not a tool call
        }
        return null;
    }
}
