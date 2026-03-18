// ============================================================
//  LIA CLAW — ListDirectoryTool
//  src/tools/ListDirectoryTool.ts
// ============================================================

import fs from 'fs';
import path from 'path';
import { BaseTool } from './BaseTool';
import { ToolResult } from '../types';

export class ListDirectoryTool extends BaseTool {
    public readonly name = 'listar_arquivos';
    public readonly description = 'Lista os arquivos e subpastas de um diretório. Use para explorar a estrutura do projeto antes de programar.';

    public readonly parametersSchema = {
        diretorio: {
            type: 'string',
            description: 'O caminho do diretório (vazio para a pasta atual)',
            required: false
        }
    };

    public async execute(args: { diretorio?: string }, _context?: any): Promise<ToolResult> {
        try {
            const targetPath = path.resolve(process.cwd(), args.diretorio || '.');
            console.log(`[📁 ListDir] Listando: ${targetPath}`);
            
            const items = fs.readdirSync(targetPath, { withFileTypes: true });
            const output = items.map(item => {
                const type = item.isDirectory() ? '[DIR]' : '[FILE]';
                return `${type} ${item.name}`;
            }).join('\n');

            return {
                output: output || 'Diretório vazio.',
                error: undefined
            };
        } catch (error: any) {
            return {
                output: `Erro ao listar diretório: ${error.message}`,
                error: error.message
            };
        }
    }
}
