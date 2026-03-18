// ============================================================
//  LIA CLAW — ShellTool
//  src/tools/ShellTool.ts
// ============================================================

import { exec } from 'child_process';
import { promisify } from 'util';
import { BaseTool } from './BaseTool';
import { ToolResult } from '../types';

const execPromise = promisify(exec);

export class ShellTool extends BaseTool {
    public readonly name = 'executar_comando';
    public readonly description = 'Executa um comando no terminal Linux local para programar, instalar dependências ou gerenciar o sistema.';
    
    public readonly parametersSchema = {
        comando: {
            type: 'string',
            description: 'O comando exato a ser executado no shell bash.',
            required: true
        }
    };

    public async execute(args: { comando: string }, _context?: any): Promise<ToolResult> {
        let attempts = 0;
        const maxAttempts = 2; // Menos tentativas que websearch por segurança

        while (attempts < maxAttempts) {
            try {
                attempts++;
                console.log(`[🐚 Shell] Executando (Tentativa ${attempts}): ${args.comando}`);
                const { stdout, stderr } = await execPromise(args.comando, { timeout: 120000 }); // 2 min timeout
                
                return {
                    output: stdout || (stderr ? `Aviso: ${stderr}` : 'Comando executado com sucesso.'),
                    error: stderr || undefined
                };
            } catch (error: any) {
                console.warn(`[⚠️ Shell] Erro na tentativa ${attempts}: ${error.message}`);
                
                // Se for timeout ou erro crítico, não tenta de novo se for o último
                if (attempts === maxAttempts) {
                    return {
                        output: `Erro persistente na execução: ${error.message}`,
                        error: error.stderr || error.message
                    };
                }
                
                // Espera um pouco antes de tentar de novo (ex: lock de arquivo desaparecer)
                await new Promise(res => setTimeout(res, 3000));
            }
        }
        return { output: 'Erro fatal no Shell.' };
    }
}
