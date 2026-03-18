// ============================================================
//  LIA CLAW — WebPageReaderTool
//  src/tools/WebPageReaderTool.ts
// ============================================================

import axios from 'axios';
import https from 'https';
import { BaseTool } from './BaseTool';
import { ToolResult } from '../types';

export class WebPageReaderTool extends BaseTool {
    public readonly name = 'ler_pagina_web';
    public readonly description = 'Visita uma URL e extrai o conteúdo em texto da página. Use para navegar na internet e pesquisar informações detalhadas.';

    public readonly parametersSchema = {
        url: {
            type: 'string',
            description: 'A URL completa do site a ser visitado (ex: https://google.com)',
            required: true
        }
    };

    public async execute(args: { url: string }, _context?: any): Promise<ToolResult> {
        try {
            console.log(`[🌐 WebReader] Visitando: ${args.url}`);
            
            // Bypass SSL se necessário (mesma lógica do Groq)
            const httpsAgent = new https.Agent({
                rejectUnauthorized: process.env.NODE_TLS_REJECT_UNAUTHORIZED === '0' ? false : true,
            });

            const response = await axios.get(args.url, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
                },
                timeout: 15000,
                httpsAgent
            });

            // Limpeza básica de HTML (remove tags, mantém texto)
            // Limpeza básica de HTML (remove tags, mantém texto)
            const text = response.data
                .replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gm, '')
                .replace(/<style\b[^>]*>([\s\S]*?)<\/style>/gm, '')
                .replace(/<[^>]+>/gm, ' ')
                .replace(/\s+/gm, ' ')
                .trim()
                .substring(0, 10000); // Limite de 10k caracteres para não estourar o contexto

            return {
                output: text || 'A página foi carregada mas não contém texto visível.',
                error: undefined
            };
        } catch (error: any) {
            console.error(`[🌐 WebReader] Erro ao ler ${args.url}:`, error.message);
            return {
                output: `Erro ao visitar a página: ${error.message}`,
                error: error.message
            };
        }
    }
}
