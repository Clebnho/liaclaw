// ============================================================
//  LIA CLAW — ToolRegistry (Registry Pattern)
//  src/tools/ToolRegistry.ts
// ============================================================

import { BaseTool } from './BaseTool';
import { ToolResult } from '../types';

/**
 * Registry central para todas as ferramentas disponíveis no LIA CLAW.
 * Permite registro dinâmico e execução por nome.
 */
export class ToolRegistry {
    private readonly tools: Map<string, BaseTool> = new Map();

    /**
     * Registra uma ou mais ferramentas no registry.
     */
    public register(...tools: BaseTool[]): void {
        for (const tool of tools) {
            this.tools.set(tool.name, tool);
            console.log(`[🔧 Tools] Registrada: ${tool.name}`);
        }
    }

    /**
     * Executa uma ferramenta pelo nome com os argumentos fornecidos.
     */
    public async execute(
        name: string,
        args: Record<string, unknown>,
        context?: { agentId?: string; agencyId?: string; agentDescription?: string }
    ): Promise<ToolResult> {
        const tool = this.tools.get(name);

        if (!tool) {
            console.warn(`[🔧 Tools] Ferramenta não encontrada: "${name}"`);
            return {
                output: `Ferramenta "${name}" não está disponível. Use apenas as ferramentas listadas.`,
                error: 'TOOL_NOT_FOUND',
            };
        }

        try {
            console.log(`[🔧 Tools] Executando: ${name}`, args);
            const result = await tool.execute(args, context);
            console.log(`[🔧 Tools] Resultado de ${name}:`, result.output.substring(0, 100));
            return result;
        } catch (error) {
            const err = error as Error;
            console.error(`[🔧 Tools] Erro em ${name}:`, err.message);
            return {
                output: `Erro ao executar ${name}: ${err.message}`,
                error: err.message,
            };
        }
    }

    /**
     * Gera a seção de system prompt descrevendo todas as ferramentas disponíveis.
     */
    public generateSystemPromptSection(): string {
        if (this.tools.size === 0) {
            return '';
        }

        const defs = Array.from(this.tools.values())
            .map((t) => t.toPromptDefinition())
            .join('\n\n');

        return `## Ferramentas Disponíveis

Para usar uma ferramenta, responda EXCLUSIVAMENTE com um bloco JSON no formato:
\`\`\`json
{"tool": "nome_da_ferramenta", "args": {"param1": "valor1"}}
\`\`\`

Quando tiver a resposta final (sem precisar de ferramenta), responda normalmente em texto.

${defs}`;
    }

    /**
     * Lista todos os nomes de ferramentas registradas.
     */
    public listTools(): string[] {
        return Array.from(this.tools.keys());
    }

    /**
     * Verifica se uma ferramenta existe.
     */
    public has(name: string): boolean {
        return this.tools.has(name);
    }

    /**
     * Retorna o número de ferramentas registradas.
     */
    public get size(): number {
        return this.tools.size;
    }
}
