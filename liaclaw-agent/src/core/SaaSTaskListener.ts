// ============================================================
//  LIA CLAW — SaaSTaskListener (Supabase Cloud)
//  Lê do projeto: https://lvftfbnjdodschbaywaf.supabase.co
//  Este modo permite que o Dashboard seja remoto.
// ============================================================

import { createClient, SupabaseClient } from '@supabase/supabase-js'
import { AgentController } from './AgentController'

export class SaaSTaskListener {
    private supabase: SupabaseClient
    private controller: AgentController
    private isStarted: boolean = false

    constructor(controller: AgentController) {
        this.controller = controller

        // Configuração via Supabase Cloud (já que você disse que está funcionando)
        this.supabase = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://lvftfbnjdodschbaywaf.supabase.co',
            process.env.SUPABASE_SERVICE_ROLE_KEY!
        )
    }

    public start() {
        if (this.isStarted) return
        this.isStarted = true

        console.log(`[🌐 SaaS/Remote] Monitorando: ${process.env.NEXT_PUBLIC_SUPABASE_URL}`)
        console.log(`[🌐 SaaS/Remote] Modo: Supabase Realtime + Polling Fallback`)

        // ESCUTA INSERTs (Realtime)
        this.supabase
            .channel('saas-tasks-remote')
            .on(
                'postgres_changes',
                { event: 'INSERT', schema: 'public', table: 'Task' },
                async (payload) => {
                    console.log(`[🌐 Realtime] Recebida: ${payload.new.id}`)
                    if (payload.new.status === 'PENDING') {
                        await this.handleTask(payload.new)
                    }
                }
            )
            .subscribe((status) => console.log(`[🌐 Realtime] Status: ${status}`))

        // POLLING de fallback
        this.startPolling()
    }

    private startPolling() {
        const poll = async () => {
            if (!this.isStarted) return
            try {
                const { data, error } = await this.supabase
                    .from('Task')
                    .select('*')
                    .eq('status', 'PENDING')
                    .limit(5)

                if (data && data.length > 0) {
                    for (const task of data) await this.handleTask(task)
                }
            } catch (err) { /* silent fail on polling */ }
            setTimeout(poll, 2000)
        }
        poll()
    }

    private async handleTask(task: any) {
        try {
            // ATOMIC LOCK
            const { data, error: lockError } = await this.supabase
                .from('Task')
                .update({ status: 'RUNNING', updatedAt: new Date().toISOString() })
                .eq('id', task.id)
                .eq('status', 'PENDING') // Garante que não foi processada ainda
                .select()
                .single()

            if (lockError || !data) return

            console.log(`[🌐 SaaS/Remote] ▶ Processando: ${task.type} (${task.id})`)

            // Busca prompt do agente no Supabase
            let customPrompt: string | undefined
            if (task.agentId) {
                const { data: ag } = await this.supabase.from('Agent').select('prompt, name').eq('id', task.agentId).single()
                if (ag) {
                    customPrompt = ag.prompt
                    console.log(`[🌐 SaaS/Remote] 🤖 Atuando como: ${ag.name}`)
                }
            }

            // Executa lógica do agente
            let result: any = null
            if (task.type === 'CHAT') {
                const response = await this.controller.processMessage(
                    `saas-${task.agentId}`,
                    task.payload?.text || '',
                    task.agentId
                )
                result = { response }
            }

            // Devolve resultado para o Supabase
            await this.supabase
                .from('Task')
                .update({ status: 'COMPLETED', result, updatedAt: new Date().toISOString() })
                .eq('id', task.id)

            console.log(`[🌐 SaaS/Remote] ✅ Finalizada: ${task.id}`)
        } catch (err) {
            console.error(`[🌐 SaaS/Remote] ❌ Erro:`, (err as Error).message)
            await this.supabase.from('Task').update({ status: 'FAILED', error: (err as Error).message }).eq('id', task.id)
        }
    }

    public stop() {
        this.isStarted = false
    }
}
