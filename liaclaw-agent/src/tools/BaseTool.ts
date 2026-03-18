// ============================================================
//  LIA CLAW — BaseTool (Abstract Class)
//  src/tools/BaseTool.ts
// ============================================================

import { ToolResult } from '../types';

/**
 * Classe base abstrata para todas as ferramentas do LIA CLAW.
 * Segue o padrão Registry — cada tool se auto-registra via ToolRegistry.
 */
export abstract class BaseTool {
    /** Nome único da ferramenta (usado pelo LLM para chamadas) */
    public abstract readonly name: string;

    /** Descrição breve da ferramenta (incluída no system prompt) */
    public abstract readonly description: string;

    /** Schema dos parâmetros esperados (para o LLM) */
    public abstract readonly parametersSchema: Record<string, { type: string; description: string; required?: boolean }>;

    /**
     * Executa a ferramenta com os argumentos fornecidos pelo LLM.
     * Deve sempre retornar um ToolResult (nunca lançar exceção pura).
     */
    public abstract execute(args: Record<string, unknown>, context?: any): Promise<ToolResult>;

    /**
     * Gera a string de schema para inclusão no system prompt.
     */
    public toPromptDefinition(): string {
        const params = Object.entries(this.parametersSchema)
            .map(([key, val]) => `  - ${key} (${val.type}${val.required ? ', obrigatório' : ''}): ${val.description}`)
            .join('\n');

        return `### Tool: ${this.name}\n**Descrição:** ${this.description}\n**Parâmetros:**\n${params}`;
    }
}
