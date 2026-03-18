// ============================================================
//  LIA CLAW — AgentDelegatorTool
//  src/tools/AgentDelegatorTool.ts
// ============================================================

import { BaseTool } from './BaseTool';
import { ToolResult } from '../types';
import { prisma } from '../lib/prisma'; // Assumindo que temos acesso ao prisma no agente

export class AgentDelegatorTool extends BaseTool {
    public readonly name = 'delegar_tarefa';
    public readonly description = 'Envia uma tarefa específica para um sub-agente especializado. Use para dividir o trabalho.';

    public readonly parametersSchema = {
        agente_nome: {
            type: 'string',
            description: 'Nome do sub-agente (ex: "Copywriter", "Programador Python")',
            required: true
        },
        instrucao: {
            type: 'string',
            description: 'A instrução detalhada do que o sub-agente deve fazer.',
            required: true
        }
    };

    /**
     * No Agente Local, a delegação pode ser simulada chamando o processMessage recursivamente
     * ou criando uma tarefa no banco caso seja distribuído.
     */
    public async execute(args: { agente_nome: string, instrucao: string }, context?: { agentId?: string }): Promise<ToolResult> {
        try {
            console.log(`[🤖 Orquestrador] Buscando sub-agente "${args.agente_nome}"...`);
            
            // 1. Tenta encontrar o sub-agente pelo nome na agência atual
            const orchestratorId = context?.agentId || process.env.AGENT_ID; 
            
            if (!orchestratorId) {
                return { output: "Erro: ID do Orquestrador não definido.", error: "MISSING_AGENT_ID" };
            }

            const orchestrator = await prisma.agent.findUnique({
                where: { id: orchestratorId },
                include: { subAgents: true }
            });

            const targetAgent = orchestrator?.subAgents.find((a: any) => {
                const search = args.agente_nome.toLowerCase();
                const nameMatch = a.name.toLowerCase().includes(search);
                const roleMatch = a.role && a.role.toLowerCase().includes(search);
                return nameMatch || roleMatch;
            });

            if (!targetAgent) {
                return {
                    output: `Erro: Sub-agente "${args.agente_nome}" não encontrado na sua equipe.`,
                    error: `Agent "${args.agente_nome}" not found.`
                };
            }

            console.log(`[🤖 Orquestrador] ▶ Delegando para "${targetAgent.name}" (${targetAgent.id})`);

            // 2. Importação dinâmica para evitar loop circular
            const { AgentController } = await import('../core/AgentController');
            const subController = new AgentController();
            
            const result = await subController.processMessage(
                `delegation-${targetAgent.id}`, 
                args.instrucao,
                targetAgent.id
            );

            return {
                output: `[RETORNO DE ${targetAgent.name}]:\n${result}`,
                error: undefined
            };
        } catch (error: any) {
            return {
                output: `Erro ao delegar: ${error.message}`,
                error: error.message
            };
        }
    }
}
