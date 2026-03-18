
import axios from 'axios';
import { ILlmProvider, Message, LlmResponse, ToolCall } from '../types';

/**
 * Provider para o Together AI (OpenAI compatible API).
 */
export class TogetherAIProvider implements ILlmProvider {
    public readonly name = 'together';
    private readonly apiKey: string;
    private readonly baseUrl = 'https://api.together.xyz/v1/chat/completions';
    private readonly model: string;

    constructor(options?: { apiKey?: string, model?: string }) {
        this.apiKey = options?.apiKey || process.env.TOGETHER_API_KEY || '';
        this.model = options?.model || 'meta-llama/Llama-3.3-70B-Instruct-Turbo';
        
        if (!this.apiKey) {
            throw new Error('[TogetherAIProvider] TOGETHER_API_KEY não configurada.');
        }
    }

    public async chat(messages: Message[], systemPrompt: string): Promise<LlmResponse> {
        const formattedMessages = [
            { role: 'system', content: systemPrompt },
            ...messages.map(m => ({
                role: m.role === 'tool' ? 'user' : m.role,
                content: m.content
            }))
        ];

        try {
            const response = await axios.post(
                this.baseUrl,
                {
                    model: this.model,
                    messages: formattedMessages,
                    temperature: 0.7,
                    max_tokens: 4096,
                },
                {
                    headers: {
                        Authorization: `Bearer ${this.apiKey}`,
                        'Content-Type': 'application/json',
                    },
                    timeout: 60000,
                }
            );

            const text: string = response.data.choices[0]?.message?.content ?? '';
            const toolCall = this.extractToolCall(text);

            return {
                content: text,
                toolCall: toolCall ?? undefined,
                isFinished: !toolCall,
                usage: response.data.usage ? {
                    promptTokens: response.data.usage.prompt_tokens,
                    completionTokens: response.data.usage.completion_tokens,
                    totalTokens: response.data.usage.total_tokens
                } : undefined
            };
        } catch (error: any) {
            console.error(`[TogetherAI Error] ${error.response?.data ? JSON.stringify(error.response.data) : error.message}`);
            throw error;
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
        } catch { /* ignore */ }
        return null;
    }
}
