// ============================================================
//  LIA CLAW — ClaudeProvider (Anthropic)
//  src/providers/ClaudeProvider.ts
// ============================================================

import Anthropic from '@anthropic-ai/sdk';
import { ILlmProvider, Message, LlmResponse, ToolCall } from '../types';

export class ClaudeProvider implements ILlmProvider {
    public readonly name = 'claude';
    private anthropic: Anthropic;
    private model: string;

    constructor(options?: { apiKey?: string, model?: string }) {
        const apiKey = options?.apiKey || process.env.ANTHROPIC_API_KEY;
        if (!apiKey) {
            throw new Error('[ClaudeProvider] ANTHROPIC_API_KEY não configurada.');
        }
        this.anthropic = new Anthropic({ apiKey });
        this.model = options?.model || 'claude-3-5-sonnet-20241022';
    }

    public async chat(messages: Message[], systemPrompt: string): Promise<LlmResponse> {
        // Converte mensagens para o formato Anthropic
        const anthropicMessages: any[] = messages
            .filter(m => m.role !== 'system')
            .map(m => ({
                role: m.role === 'tool' ? 'user' : m.role,
                content: String(m.content || '')
            }));

        try {
            const response = await this.anthropic.messages.create({
                model: this.model,
                max_tokens: 4096,
                system: systemPrompt,
                messages: anthropicMessages,
                temperature: 0.7,
            });

            // No Anthropic SDK, o content é um array
            const text = response.content
                .filter(c => c.type === 'text')
                .map(c => (c as any).text)
                .join('\n');

            const toolCall = this.extractToolCall(text);

            return {
                content: text,
                toolCall: toolCall ?? undefined,
                isFinished: !toolCall,
            };
        } catch (error: any) {
            console.error(`[Claude Provider Error]: ${error.message}`);
            throw new Error(`[Claude Error] Falha na API da Anthropic: ${error.message}`);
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
            // Not a valid tool call
        }
        return null;
    }
}
