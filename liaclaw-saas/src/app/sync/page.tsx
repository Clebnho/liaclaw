'use client'

import { useState } from 'react'
import { CloudUpload, CheckCircle, Loader2, Database, ShieldCheck, Sparkles } from 'lucide-react'
import { syncAgents, syncAgencies, syncProviders } from './actions'

export default function SyncPage() {
    const [status, setStatus] = useState<'idle' | 'syncing' | 'completed' | 'error'>('idle')
    const [logs, setLogs] = useState<string[]>([])
    const [progress, setProgress] = useState(0)

    const addLog = (msg: string) => setLogs(p => [...p, `[${new Date().toLocaleTimeString()}] ${msg}`])

    const startSync = async () => {
        setStatus('syncing')
        setProgress(10)
        setLogs(['🚀 Iniciando migração para Supabase Cloud...'])

        try {
            addLog('Lendo Agências locais...')
            const agRes = await syncAgencies()
            addLog(`✅ Agências sincronizadas: ${agRes.count}`)
            setProgress(40)

            addLog('Lendo Provedores de IA...')
            const prRes = await syncProviders()
            addLog(`✅ Provedores sincronizados: ${prRes.count}`)
            setProgress(70)

            addLog('Sincronizando Agentes...')
            const agEntRes = await syncAgents()
            addLog(`✅ Agentes ativos na nuvem: ${agEntRes.count}`)
            setProgress(100)

            setStatus('completed')
            addLog('✨ Sincronização finalizada com sucesso!')
        } catch (err) {
            setStatus('error')
            addLog(`❌ ERRO: ${(err as Error).message}`)
        }
    }

    return (
        <div className="max-w-4xl mx-auto p-12 space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="text-center space-y-4">
                <div className="inline-flex p-4 rounded-3xl bg-blue-500/10 border border-blue-500/20 text-blue-500 mb-2">
                    <CloudUpload className="w-12 h-12" />
                </div>
                <h1 className="text-5xl font-extrabold tracking-tighter">
                    Subir para o <span className="gradient-text">Supabase Cloud</span>
                </h1>
                <p className="text-muted-foreground text-lg max-w-xl mx-auto">
                    Exporte seus agentes, configurações e dados do banco local diretamente para a nuvem segura do Supabase.
                </p>
            </div>

            <div className="glass-card rounded-[2.5rem] p-10 border border-white/5 relative bg-white/2 backdrop-blur-3xl">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                    <div className="p-6 rounded-3xl bg-black/20 border border-white/5 space-y-3">
                        <Database className="w-6 h-6 text-emerald-500" />
                        <h3 className="font-bold">Banco Local</h3>
                        <p className="text-xs text-muted-foreground italic">PostgreSQL (localhost:5432)</p>
                    </div>
                    <div className="flex items-center justify-center">
                        <div className={`h-1 w-full rounded-full transition-all duration-1000 ${status === 'syncing' ? 'bg-blue-600 animate-pulse' : 'bg-white/10'}`} />
                    </div>
                    <div className="p-6 rounded-3xl bg-black/20 border border-white/5 space-y-3">
                        <ShieldCheck className="w-6 h-6 text-blue-500" />
                        <h3 className="font-bold">Supabase Remote</h3>
                        <p className="text-xs text-muted-foreground truncate">https://lvftfbnjdodschbaywaf...</p>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="h-4 w-full bg-white/5 rounded-full overflow-hidden p-1 border border-white/5">
                        <div
                            className="h-full bg-blue-600 rounded-full transition-all duration-500 shadow-[0_0_20px_rgba(37,99,235,0.5)]"
                            style={{ width: `${progress}%` }}
                        />
                    </div>

                    <div className="h-64 bg-black/40 rounded-3xl p-6 font-mono text-xs overflow-y-auto space-y-2 border border-white/5 scrollbar-thin">
                        {logs.map((log, i) => (
                            <div key={i} className={log.includes('❌') ? 'text-red-400' : log.includes('✅') ? 'text-emerald-400' : 'text-blue-300/80'}>
                                {log}
                            </div>
                        ))}
                    </div>

                    <button
                        onClick={startSync}
                        disabled={status === 'syncing' || status === 'completed'}
                        className="w-full py-5 rounded-2xl bg-blue-600 hover:bg-blue-700 transition-all font-bold text-lg flex items-center justify-center gap-3 shadow-2xl shadow-blue-600/20 active:scale-[0.98] disabled:opacity-50"
                    >
                        {status === 'syncing' ? (
                            <>
                                <Loader2 className="w-6 h-6 animate-spin" />
                                Sincronizando...
                            </>
                        ) : status === 'completed' ? (
                            <>
                                <CheckCircle className="w-6 h-6 text-emerald-400" />
                                Operação Concluída
                            </>
                        ) : (
                            <>
                                <Sparkles className="w-6 h-6" />
                                Iniciar Upload para Nuvem
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    )
}
