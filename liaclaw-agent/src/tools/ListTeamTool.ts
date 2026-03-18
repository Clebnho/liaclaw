import { BaseTool } from './BaseTool';
import { ToolResult } from '../types';
import { prisma } from '../lib/prisma';

export class ListTeamTool extends BaseTool {
    public readonly name = 'listar_equipe';
    public readonly description = 'Lista todos os sub-agentes e especialistas disponíveis na sua equipe para delegação.';

    public readonly parametersSchema = {};

    public async execute(_args: Record<string, unknown>, context?: { agentId?: string }): Promise<ToolResult> {
        try {
            const orchestratorId = context?.agentId || process.env.AGENT_ID;
            
            if (!orchestratorId) {
                return { output: "Erro: ID do Orquestrador não definido.", error: "MISSING_AGENT_ID" };
            }

            const orchestrator = await prisma.agent.findUnique({
                where: { id: orchestratorId },
                include: { 
                    subAgents: {
                        select: {
                            id: true,
                            name: true,
                            role: true
                        }
                    } 
                }
            });

            if (!orchestrator || orchestrator.subAgents.length === 0) {
                return { output: "Você não possui sub-agentes cadastrados na sua equipe." };
            }

            const teamList = orchestrator.subAgents.map(a => `- ${a.name} (Role: ${a.role || 'Especialista'}) [ID: ${a.id}]`).join('\n');
            
            return {
                output: `Equipe Disponível para Delegação:\n${teamList}\n\nUse o nome do agente para delegar tarefas.`
            };
        } catch (error: any) {
            return { output: `Erro ao listar equipe: ${error.message}`, error: error.message };
        }
    }
}
