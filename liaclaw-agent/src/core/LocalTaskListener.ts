// ============================================================
//  LIA CLAW — LocalTaskListener (Prisma / PostgreSQL Local)
//  Lê do banco de dados local (conforme .env/DATABASE_URL)
//  Permite que o Dashboard local envie tarefas ao Agente.
// ============================================================

import { prisma } from '../lib/prisma'
import { AgentController } from './AgentController'

export class LocalTaskListener {
    private controller: AgentController
    private isStarted: boolean = false
    private pollTimeout: NodeJS.Timeout | null = null

    constructor(controller: AgentController) {
        this.controller = controller
    }

    public start() {
        if (this.isStarted) return
        this.isStarted = true

        console.log(`[🏠 Local/DB] Monitorando tarefas no banco de dados Postgres...`)
        this.startPolling()
    }

    private startPolling() {
        const poll = async () => {
            if (!this.isStarted) return
            try {
                // Busca as últimas 5 tarefas pendentes
                const tasks = await prisma.task.findMany({
                    where: { status: 'PENDING' },
                    take: 5,
                    orderBy: { createdAt: 'asc' }
                })

                if (tasks && tasks.length > 0) {
                    for (const task of tasks) {
                        await this.handleTask(task)
                    }
                }
            } catch (err) {
                console.error(`[🏠 Local/DB] Erro no polling:`, (err as Error).message)
            }
            this.pollTimeout = setTimeout(poll, 1500) // Polling a cada 1.5s
        }
        poll()
    }

    private async handleTask(task: any) {
        try {
            // ATOMIC LOCK — Usando updateMany para garantir que ninguém mais pegou
            const updated = await prisma.task.updateMany({
                where: { 
                    id: task.id,
                    status: 'PENDING'
                },
                data: { 
                    status: 'RUNNING',
                    updatedAt: new Date()
                }
            })

            // Se nenhum registro foi alterado, outra instância pegou a tarefa
            if (updated.count === 0) return

            console.log(`[🏠 Local/DB] ▶ Processando: ${task.type} (${task.id})`)

            // Executa lógica do agente
            let result: any = null
            if (task.type === 'CHAT') {
                const response = await this.controller.processMessage(
                    `local-${task.agentId}`,
                    task.payload?.text || '',
                    task.agentId
                )
                result = { response }
            }

            // Atualiza status final
            await prisma.task.update({
                where: { id: task.id },
                data: { 
                    status: 'COMPLETED',
                    result: result as any, // Fix typing for Json
                    updatedAt: new Date()
                }
            })

            console.log(`[🏠 Local/DB] ✅ Finalizada: ${task.id}`)
        } catch (err) {
            console.error(`[🏠 Local/DB] ❌ Erro na tarefa ${task.id}:`, (err as Error).message)
            try {
                await prisma.task.update({
                    where: { id: task.id },
                    data: { 
                        status: 'FAILED',
                        error: (err as Error).message,
                        updatedAt: new Date()
                    }
                })
            } catch (e) {}
        }
    }

    public stop() {
        this.isStarted = false
        if (this.pollTimeout) clearTimeout(this.pollTimeout)
    }
}
