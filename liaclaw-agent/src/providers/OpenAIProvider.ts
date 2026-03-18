// ============================================================
//  LIA CLAW — OpenAIProvider (Generic OpenAI-Compatible)
//  src/providers/OpenAIProvider.ts
// ============================================================

import axios from 'axios';
import { ILlmProvider, Message, LlmResponse, ToolCall } from '../types';

export class OpenAIProvider implements ILlmProvider {
    public readonly name = 'openai';
    private readonly apiKey: string;
    private readonly baseUrl: string;
    private readonly model: string;

    constructor(options?: { apiKey?: string, model?: string, baseUrl?: string }) {
        this.apiKey = options?.apiKey || process.env.OPENAI_API_KEY || '';
        this.baseUrl = options?.baseUrl || 'https://api.openai.com/v1/chat/completions';
        
        // Se a URL terminar apenas com o domínio/v1, adiciona o endpoint de chat
        if (!this.baseUrl.endsWith('/chat/completions') && !this.baseUrl.endsWith('/completions')) {
           this.baseUrl = this.baseUrl.replace(/\/$/, '') + '/chat/completions';
        }

        this.model = options?.model || 'gpt-4o';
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
                    temperature: 0.7,
                },
                {
                    headers: {
                        'Authorization': `Bearer ${this.apiKey}`,
                        'Content-Type': 'application/json',
                    },
                    timeout: 120000,
                }
            );

            const text: string = response.data.choices[0]?.message?.content ?? '';
            const toolCall = this.extractToolCall(text);

            return {
                content: text,
                toolCall: toolCall ?? undefined,
                isFinished: !toolCall,
            };
        } catch (error: any) {
            console.error(`[OpenAI Generic Provider Error]: ${error.message}`);
            throw new Error(`[LLM Error] Falha na comunicação com o provedor: ${error.message}`);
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
