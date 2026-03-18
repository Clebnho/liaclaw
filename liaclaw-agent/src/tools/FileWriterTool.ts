// ============================================================
//  LIA CLAW — FileWriterTool
//  src/tools/FileWriterTool.ts
// ============================================================

import fs from 'fs';
import path from 'path';
import { BaseTool } from './BaseTool';
import { ToolResult } from '../types';

/**
 * Ferramenta para criar/escrever arquivos no sistema local.
 */
export class FileWriterTool extends BaseTool {
    public readonly name = 'escrever_arquivo';
    public readonly description =
        'Cria ou sobrescreve um arquivo no sistema de arquivos local com o conteúdo especificado.';
    public readonly parametersSchema = {
        caminho: {
            type: 'string',
            description: 'Caminho relativo do arquivo a ser criado (ex: ./output/relatorio.md)',
            required: true,
        },
        conteudo: {
            type: 'string',
            description: 'Conteúdo textual a ser escrito no arquivo.',
            required: true,
        },
    };

    public async execute(args: Record<string, unknown>, _context?: any): Promise<ToolResult> {
        const caminho = args.caminho as string;
        const conteudo = args.conteudo as string;

        if (!caminho || !conteudo) {
            return { output: 'Erro: caminho e conteudo são obrigatórios.', error: 'MISSING_ARGS' };
        }

        // Sanitiza o caminho para evitar path traversal
        const sanitized = path.normalize(caminho).replace(/^(\.\.[/\\])+/, '');
        const resolved = path.resolve(process.cwd(), sanitized);

        // Garante que o diretório existe
        const dir = path.dirname(resolved);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }

        fs.writeFileSync(resolved, conteudo, 'utf-8');
        return { output: `Arquivo criado com sucesso: ${sanitized} (${conteudo.length} caracteres)` };
    }
}
