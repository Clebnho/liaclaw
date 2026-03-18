// ============================================================
//  LIA CLAW — FileReaderTool
//  src/tools/FileReaderTool.ts
// ============================================================

import fs from 'fs';
import path from 'path';
import { BaseTool } from './BaseTool';
import { ToolResult } from '../types';

/**
 * Ferramenta para ler arquivos do sistema local.
 */
export class FileReaderTool extends BaseTool {
    public readonly name = 'ler_arquivo';
    public readonly description = 'Lê o conteúdo de um arquivo de texto do sistema local.';
    public readonly parametersSchema = {
        caminho: {
            type: 'string',
            description: 'Caminho relativo do arquivo a ser lido (ex: ./data/notas.txt)',
            required: true,
        },
    };

    public async execute(args: Record<string, unknown>, _context?: any): Promise<ToolResult> {
        const caminho = args.caminho as string;
        if (!caminho) {
            return { output: 'Erro: caminho é obrigatório.', error: 'MISSING_ARGS' };
        }

        const sanitized = path.normalize(caminho).replace(/^(\.\.[/\\])+/, '');
        const resolved = path.resolve(process.cwd(), sanitized);

        if (!fs.existsSync(resolved)) {
            return { output: `Arquivo não encontrado: ${sanitized}`, error: 'FILE_NOT_FOUND' };
        }

        const stat = fs.statSync(resolved);
        const MAX_SIZE = 100 * 1024; // 100KB
        if (stat.size > MAX_SIZE) {
            return {
                output: `Esse arquivo excede o limite de 100KB suportado (${Math.round(stat.size / 1024)}KB).`,
                error: 'FILE_TOO_LARGE',
            };
        }

        const content = fs.readFileSync(resolved, 'utf-8');
        return { output: content };
    }
}
