// ============================================================
//  LIA CLAW — WorkflowExecutor
//  src/core/WorkflowExecutor.ts
// ============================================================

import { prisma } from '../lib/prisma';
import { ProviderFactory } from '../providers/ProviderFactory';

export class WorkflowExecutor {
    /**
     * Tenta processar uma mensagem através de workflows ativos.
     * Retorna a resposta se um workflow assumiu o controle, null caso contrário.
     */
    public async process(
        externalUserId: string,
        input: string,
        agencyId: string,
        channelId?: string
    ): Promise<string | null> {
        // 1. Verifica se já existe uma sessão ativa para este usuário
        let session = await prisma.workflowSession.findFirst({
            where: {
                externalUserId,
                agencyId,
                status: 'ACTIVE'
            },
            include: {
                workflow: true
            }
        });

        if (session) {
            console.log(`[🔄 Workflow] Continuando sessão "${session.workflow.name}" para ${externalUserId}`);
            return this.executeNextStep(session, input);
        }

        // 2. Procura workflows ativos com o gatilho "message_received"
        const activeWorkflows = await prisma.agencyWorkflow.findMany({
            where: {
                agencyId,
                isActive: true,
                workflow: {
                    isActive: true,
                }
            },
            include: {
                workflow: true
            }
        });

        for (const aw of activeWorkflows) {
            const workflow = aw.workflow;
            const nodes = workflow.nodes as any[];
            
            // Procura nó trigger que bate com a entrada (simplificado: qualquer mensagem inicia)
            const triggerNode = nodes.find(n => n.type === 'trigger');
            
            if (triggerNode) {
                console.log(`[🚀 Workflow] Iniciando "${workflow.name}" para ${externalUserId}`);
                
                // Cria nova sessão
                session = await prisma.workflowSession.create({
                    data: {
                        workflowId: workflow.id,
                        agencyId,
                        externalUserId,
                        channelId,
                        currentNodeId: triggerNode.id,
                        status: 'ACTIVE',
                        data: {}
                    },
                    include: {
                        workflow: true
                    }
                });

                return this.executeNextStep(session, input);
            }
        }

        return null;
    }

    private async executeNextStep(session: any, input: string): Promise<string> {
        const workflow = session.workflow;
        const nodes = workflow.nodes as any[];
        const edges = workflow.edges as any[];
        
        // Encontra o próximo nó com base no currentNodeId
        const outgoingEdge = edges.find(e => e.source === session.currentNodeId);
        
        if (!outgoingEdge) {
            await this.completeSession(session.id);
            return "Fluxo encerrado. Como posso ajudar agora?";
        }

        const nextNode = nodes.find(n => n.id === outgoingEdge.target);
        if (!nextNode) {
            await this.completeSession(session.id);
            return "Erro no fluxo. Encerrando sessão.";
        }

        // Atualiza o estado da sessão
        await prisma.workflowSession.update({
            where: { id: session.id },
            data: { currentNodeId: nextNode.id }
        });

        // Lógica por tipo de nó
        switch (nextNode.type) {
            case 'action':
                return this.handleActionNode(session, nextNode, input);
            case 'condition':
                return this.handleConditionNode(session, nextNode, input);
            case 'approval':
                return this.handleApprovalNode(session, nextNode, input);
            default:
                return "Processando próximo passo...";
        }
    }

    private async handleActionNode(session: any, node: any, input: string): Promise<string> {
        const provider = ProviderFactory.getActiveProvider();
        
        // 1. Prompt de Execução com Contexto de Memória
        const prompt = `Você é um Agente Especialista no fluxo: "${session.workflow.name}".
OBJETIVO ATUAL: ${node.data?.label || 'Atendimento'}
DESCRIÇÃO: ${node.data?.description || ''}

DADOS COLETADOS ATÉ AGORA: ${JSON.stringify(session.data || {})}
ENTRADA DO USUÁRIO: "${input}"

TAREFA: Responda ao usuário seguindo o fluxo imobiliário. Seja humano, direto e profissional.
Se este passo exigir coletar dados (BANT), faça a pergunta necessária.
Retorne APENAS a fala para o usuário.`;

        const response = await provider.chat([{ role: 'user', content: prompt }], "Você é um assistente comercial especializado.");
        
        // 2. EXTRAÇÃO DE DADOS EM PARALELO (Inteligência de Fundo)
        this.extractDataInParallel(session.id, input, session.data || {});

        return response.content;
    }

    /**
     * Extrai informações valiosas da mensagem em background para alimentar o CRM/Sessão.
     */
    private async extractDataInParallel(sessionId: string, input: string, currentData: any) {
        try {
            const provider = ProviderFactory.getActiveProvider();
            const extractionPrompt = `Analise a mensagem do usuário e extraia dados imobiliários em JSON.
Campos possíveis: 'budget', 'location', 'urgency', 'propertyType', 'name', 'phone', 'email'.
Só retorne os campos que encontrar. Se não encontrar nada novo, retorne {}.

MENSAGEM DO USUÁRIO: "${input}"
DADOS ATUAIS DA SESSÃO: ${JSON.stringify(currentData)}

IMPORTANTE: Responda APENAS com o objeto JSON.`;

            const extraction = await provider.chat([{ role: 'user', content: extractionPrompt }], "Você é um Extrator de Dados Silencioso (Data Intelligence).");
            const rawJson = extraction.content.trim().match(/\{.*\}/s)?.[0] || '{}';
            const newData = JSON.parse(rawJson);

            if (Object.keys(newData).length > 0) {
                console.log(`[📊 Workflow] Inteligência detectada:`, newData);
                await prisma.workflowSession.update({
                    where: { id: sessionId },
                    data: { 
                        data: { ...(currentData as any), ...newData } 
                    }
                });
            }
        } catch (e) {
            console.error('[⚠️ Extraction] Falha na inteligência paralela.', e);
        }
    }

    private async handleConditionNode(session: any, node: any, input: string): Promise<string> {
        // Lógica de decisão (ex: score > 50)
        // Por simplicidade, segue o fluxo principal
        return "Analisando condições...";
    }

    private async handleApprovalNode(session: any, node: any, input: string): Promise<string> {
        // Se é a primeira vez no nó, envia a pergunta
        if (!session.data?.waitingApproval) {
            await prisma.workflowSession.update({
                where: { id: session.id },
                data: { data: { ...(session.data as any), waitingApproval: true } }
            });
            return node.data?.message || "Você aprova este item para prosseguir?";
        }

        // Se já estava esperando, processa a resposta
        const provider = ProviderFactory.getActiveProvider();
        const checkPrompt = `O usuário respondeu: "${input}". 
        Ele aprovou ou recusou? Responda apenas "APROVADO" ou "RECUSADO" ou "OUTRO".`;
        
        const decision = await provider.chat([{ role: 'user', content: checkPrompt }], "Você é um validador de aprovação.");
        const result = decision.content.trim().toUpperCase();

        if (result === 'APROVADO') {
            await prisma.workflowSession.update({
                where: { id: session.id },
                data: { data: { ...(session.data as any), waitingApproval: false, approved: true } }
            });
            return "✅ Ótimo! Continuando o fluxo...";
        } else if (result === 'RECUSADO') {
            await this.completeSession(session.id);
            return "❌ Entendido. O fluxo foi interrompido conforme sua escolha.";
        } else {
            return "Por favor, responda com algo como 'Sim, aprovo' ou 'Não' para continuarmos.";
        }
    }

    private async completeSession(id: string) {
        await prisma.workflowSession.update({
            where: { id },
            data: { status: 'COMPLETED' }
        });
    }
}
