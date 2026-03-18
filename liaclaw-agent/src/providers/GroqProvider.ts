// ============================================================
//  LIA CLAW — GroqProvider
//  src/providers/GroqProvider.ts
// ============================================================

import axios from 'axios';
import https from 'https';
import FormData from 'form-data';
import { ILlmProvider, Message, LlmResponse, ToolCall } from '../types';

// Permite bypass de cert em dev local (NODE_TLS_REJECT_UNAUTHORIZED=0 no .env)
const httpsAgent = new https.Agent({
    rejectUnauthorized: process.env.NODE_TLS_REJECT_UNAUTHORIZED !== '0' ? true : false,
});


export class GroqProvider implements ILlmProvider {
    public readonly name = 'groq';
    private readonly apiKey: string;
    private readonly baseUrl = 'https://api.groq.com/openai/v1/chat/completions';
    private readonly transcribeUrl = 'https://api.groq.com/openai/v1/audio/transcriptions';
    private readonly models = [
        'llama-3.3-70b-versatile',
        'llama-3.1-8b-instant',
        'llama-3.2-11b-vision-preview',
        'llama-3.2-3b-preview'
    ];


    private readonly customModel?: string;

    constructor(options?: { apiKey?: string, model?: string }) {
        const apiKey = options?.apiKey || process.env.GROQ_API_KEY;
        if (!apiKey || apiKey === 'your_groq_api_key_here') {
            throw new Error('[GroqProvider] GROQ_API_KEY não configurada.');
        }
        this.apiKey = apiKey;
        this.customModel = options?.model;
    }

    public async chat(messages: Message[], systemPrompt: string): Promise<LlmResponse> {
        const formattedMessages = this.formatMessages(messages, systemPrompt);

        let retries = 3;
        let delay = 1500;
        let modelIndex = 0;

        while (retries > 0) {
            const currentModel = this.customModel || this.models[modelIndex] || this.models[0];
            try {
                const response = await axios.post(
                    this.baseUrl,
                    {
                        model: currentModel,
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
            } catch (error: any) {
                const isRateLimit = error.response?.status === 429;
                const errorData = error.response?.data ? JSON.stringify(error.response.data) : error.message;
                
                if (isRateLimit && retries > 1) {
                    modelIndex = (modelIndex + 1) % this.models.length;
                    const nextModel = this.models[modelIndex];
                    console.warn(`[Groq] Rate limit hit. Swapping to ${nextModel} and retrying in ${delay / 1000}s...`);
                    
                    await new Promise(resolve => setTimeout(resolve, delay));
                    retries--;
                    delay *= 2; // Aumento exponencial mais agressivo
                    continue;
                }

                
                console.error(`[Groq Error] Status: ${error.response?.status} - ${errorData}`);
                throw error;
            }
        }

        throw new Error('[Groq] Falha após múltiplas tentativas e troca de modelos (Rate Limit)');
    }

    public async transcribe(audioBuffer: Buffer, fileName: string): Promise<string> {
        try {
            const form = new FormData();
            form.append('file', audioBuffer, { filename: fileName });
            form.append('model', 'whisper-large-v3');
            form.append('response_format', 'json');
            form.append('language', 'pt');

            const response = await axios.post(
                this.transcribeUrl,
                form,
                {
                    headers: {
                        ...form.getHeaders(),
                        'Authorization': `Bearer ${this.apiKey}`
                    },
                    httpsAgent
                }
            );

            return response.data.text ?? '';
        } catch (error: any) {
            console.error('[Groq Transcription Error]:', error.response?.data || error.message);
            throw new Error('Falha na transcrição de áudio.');
        }
    }

    private formatMessages(messages: Message[], systemPrompt: string): any[] {
        const formatted = [{ role: 'system', content: systemPrompt }];
        
        for (const m of messages) {
            if (m.role === 'system') continue;
            
            // Groq fallback: converte tokens de tool para user se necessário, 
            // ou mantém o fluxo OpenAI se o modelo for compatível.
            // Para simplicidade e compatibilidade com o ReAct loop manual, usamos user/assistant.
            let role = m.role;
            if (role === 'tool') role = 'user';
            
            formatted.push({
                role: role,
                content: String(m.content || '')
            });
        }
        
        return formatted;
    }

    private extractToolCall(text: string): ToolCall | null {
        try {
            // Tenta Markdown primeiro
            const match = text.match(/```json\s*([\s\S]*?)\s*```/);
            let jsonStr = match ? match[1] : text.trim();

            // Se não encontrou markdown, tenta achar o primeiro { e o último }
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
            // Não é um JSON válido ou não é uma tool call
        }
        return null;
    }
}
