
import axios from 'axios';
import { ILlmProvider, Message, LlmResponse, ToolCall } from '../types';

/**
 * Provider para o Pollinations AI (Grátis, sem chave).
 * Usado como último recurso (Ultimate Fallback) para evitar quedas no sistema.
 */
export class PollinationsProvider implements ILlmProvider {
    public readonly name = 'pollinations';
    private readonly baseUrl = 'https://text.pollinations.ai/openai/v1/chat/completions';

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
                    model: 'openai', // Pollinations roteia para o melhor modelo disponível
                    messages: formattedMessages,
                    temperature: 0.7,
                },
                {
                    headers: { 'Content-Type': 'application/json' },
                    timeout: 45000,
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
            console.error(`[Pollinations Error] ${error.message}`);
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
