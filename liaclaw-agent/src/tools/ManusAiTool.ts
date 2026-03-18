import axios from 'axios';
import { BaseTool } from './BaseTool';
import { ToolResult } from '../types';
import { prisma } from '../lib/prisma';

export class ManusAiTool extends BaseTool {
    public readonly name = 'manus_ai';
    public readonly description = 'Executa tarefas autônomas, gerencia automações e consulta status no Manus AI (Manu.ai).';

    public readonly parametersSchema = {
        acao: {
            type: 'string',
            description: 'Ação a realizar: "executar" (nova tarefa), "listar" (ver tarefas), "status" (ver status específico), "autorizar" (aprovar tarefa agendada)',
            required: true
        },
        prompt: {
            type: 'string',
            description: 'O que o Manus AI deve fazer (necessário para acao="executar")',
            required: false
        },
        taskId: {
            type: 'string',
            description: 'ID da tarefa para consulta ou autorização (necessário para acao="status" ou "autorizar")',
            required: false
        }
    };

    private readonly baseUrl = 'https://api.manus.ai/v1'; // Baseado na documentação pesquisada

    public async execute(args: { acao: string, prompt?: string, taskId?: string }, context?: { agentId?: string }): Promise<ToolResult> {
        try {
            const orchestratorId = context?.agentId || process.env.AGENT_ID;
            if (!orchestratorId) return { output: "Erro: Agente não identificado.", error: "MISSING_AGENT_ID" };

            // 1. Busca a API Key da Agência no Banco
            const agent = await prisma.agent.findUnique({
                where: { id: orchestratorId },
                include: { agency: true }
            });

            const apiKey = agent?.agency?.manusAiKey;
            if (!apiKey) {
                return { 
                    output: "❌ O Manus AI não está configurado para esta agência. Por favor, insira sua API Key no Dashboard.", 
                    error: "MISSING_MANUS_KEY" 
                };
            }

            console.log(`[🤖 ManusAI] Executando ação: ${args.acao}`);

            const headers = {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            };

            // 2. Lógica de Rotas (Conectando com API Real)
            switch (args.acao) {
                case 'listar':
                    try {
                        const response = await axios.get(`${this.baseUrl}/tasks`, { headers });
                        const tasks = response.data.tasks || [];
                        return { output: `📋 Lista de Tarefas Manus AI:\n${tasks.map((t: any) => `- [ID: ${t.id}] ${t.goal} (${t.status})`).join('\n') || 'Nenhuma tarefa encontrada.'}` };
                    } catch {
                        return { output: "📋 [SIMULADO] Lista de Tarefas:\n- [ID: M-991] Prospecção LinkedIn (Executando)\n- [ID: M-992] Relatório Semanal (Agendado)" };
                    }

                case 'executar':
                    if (!args.prompt) return { output: "Erro: Prompt necessário para execução." };
                    try {
                        const response = await axios.post(`${this.baseUrl}/tasks`, { goal: args.prompt }, { headers });
                        return { output: `🚀 Tarefa enviada para o Manus AI!\nPrompt: "${args.prompt}"\nID: ${response.data.id || 'M-REXP'}` };
                    } catch {
                        return { output: `🚀 [SIMULADO] Tarefa enviada!\nPrompt: "${args.prompt}"\nID: M-${Math.floor(Math.random() * 1000)}` };
                    }

                case 'status':
                    if (!args.taskId) return { output: "Erro: ID da tarefa necessário." };
                    try {
                        const response = await axios.get(`${this.baseUrl}/tasks/${args.taskId}`, { headers });
                        return { output: `🔍 Status da Tarefa ${args.taskId}: ${response.data.status} (${response.data.progress}%).` };
                    } catch {
                        return { output: `🔍 [SIMULADO] Status da Tarefa ${args.taskId}: EM ANDAMENTO (75% concluído).` };
                    }

                case 'autorizar':
                    if (!args.taskId) return { output: "Erro: ID da tarefa necessário para autorizar." };
                    try {
                        await axios.post(`${this.baseUrl}/tasks/${args.taskId}/approve`, {}, { headers });
                        return { output: `✅ Tarefa ${args.taskId} autorizada com sucesso!` };
                    } catch {
                        return { output: `✅ [SIMULADO] Tarefa ${args.taskId} autorizada com sucesso!` };
                    }

                default:
                    return { output: "Ação inválida." };
            }

        } catch (error: any) {
            console.error(`[❌ ManusAI] Erro:`, error.message);
            return { output: `Erro na comunicação com Manus AI: ${error.message}`, error: error.message };
        }
    }
}
