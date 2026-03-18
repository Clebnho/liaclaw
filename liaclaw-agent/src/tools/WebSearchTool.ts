// ============================================================
//  LIA CLAW — WebSearchTool (Improved)
//  src/tools/WebSearchTool.ts
// ============================================================

import axios from 'axios';
import https from 'https';
import { BaseTool } from './BaseTool';
import { ToolResult } from '../types';

export class WebSearchTool extends BaseTool {
    public readonly name = 'buscar_web';
    public readonly description = 'Pesquisa informações atualizadas na internet. Use para encontrar fatos, notícias ou dados que você não conhece.';
    
    public readonly parametersSchema = {
        query: {
            type: 'string',
            description: 'O que você quer pesquisar.',
            required: true
        }
    };

    public async execute(args: { query: string }, _context?: any): Promise<ToolResult> {
        let attempts = 0;
        const maxAttempts = 3;

        while (attempts < maxAttempts) {
            try {
                attempts++;
                console.log(`[🌐 WebSearch] Pesquisando (Tentativa ${attempts}): ${args.query}`);
                
                const httpsAgent = new https.Agent({
                    rejectUnauthorized: process.env.NODE_TLS_REJECT_UNAUTHORIZED === '0' ? false : true,
                });

                const response = await axios.get('https://duckduckgo.com/lite/', {
                    params: { q: args.query },
                    headers: {
                        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
                    },
                    httpsAgent,
                    timeout: 15000
                });

                const html = response.data;
                const results: string[] = [];
                const matches = html.matchAll(/<a class='result-link' href='(.*?)'>(.*?)<\/a>|<td class='result-snippet'>(.*?)<\/td>/g);
                
                for (const match of matches) {
                    if (match[2]) {
                        const lastTitle = match[2].replace(/<[^>]+>/g, '');
                        const link = match[1];
                        results.push(`🔹 **${lastTitle}** (${link})`);
                    } else if (match[3]) {
                        const snippet = match[3].replace(/<[^>]+>/g, '').trim();
                        if (results.length > 0) results[results.length - 1] += `\n   ${snippet}`;
                    }
                    if (results.length >= 8) break;
                }

                if (results.length === 0) return { output: 'Nenhum resultado encontrado.' };

                return { output: `Resultados encontrados:\n\n${results.join('\n\n')}` };
            } catch (error: any) {
                console.warn(`[⚠️ WebSearch] Falha na tentativa ${attempts}: ${error.message}`);
                if (attempts === maxAttempts) {
                    return { output: `Erro persistente na busca: ${error.message}`, error: error.message };
                }
                await new Promise(res => setTimeout(res, 2000 * attempts)); // Backoff
            }
        }
        return { output: 'Erro desconhecido na busca.' };
    }
}
