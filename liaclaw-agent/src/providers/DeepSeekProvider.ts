// ============================================================
//  LIA CLAW — DeepSeekProvider
//  src/providers/DeepSeekProvider.ts
// ============================================================

import axios from 'axios';
import https from 'https';
import { ILlmProvider, Message, LlmResponse, ToolCall } from '../types';

// Permite bypass de cert em dev local (NODE_TLS_REJECT_UNAUTHORIZED=0 no .env)
const httpsAgent = new https.Agent({
    rejectUnauthorized: process.env.NODE_TLS_REJECT_UNAUTHORIZED !== '0' ? true : false,
});


export class DeepSeekProvider implements ILlmProvider {
    public readonly name = 'deepseek';
    private readonly apiKey: string;
    private readonly baseUrl = 'https://api.deepseek.com/v1/chat/completions';
    private readonly model = 'deepseek-chat';

    constructor() {
        const apiKey = process.env.DEEPSEEK_API_KEY;
        if (!apiKey || apiKey === 'your_deepseek_api_key_here') {
            throw new Error('[DeepSeekProvider] DEEPSEEK_API_KEY não configurada no .env');
        }
        this.apiKey = apiKey;
    }

    public async chat(messages: Message[], systemPrompt: string): Promise<LlmResponse> {
        const formattedMessages = [
            { role: 'system', content: systemPrompt },
            ...messages
                .filter((m) => m.role !== 'system')
                .map((m) => ({ role: m.role === 'tool' ? 'user' : m.role, content: m.content })),
        ];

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
                timeout: 120000,
                httpsAgent,
            }
        );

        const text: string = response.data.choices[0]?.message?.content ?? '';
        const toolCall = this.extractToolCall(text);

        return {
            content: text,
            toolCall: toolCall ?? undefined,
            isFinished: !toolCall,
        };
    }

    private extractToolCall(text: string): ToolCall | null {
        try {
            const match = text.match(/```json\s*([\s\S]*?)\s*```/);
            if (!match) return null;

            const parsed = JSON.parse(match[1]);
            if (parsed.tool && typeof parsed.tool === 'string') {
                return { name: parsed.tool, args: parsed.args ?? {} };
            }
        } catch {
            // JSON inválido
        }
        return null;
    }
}
