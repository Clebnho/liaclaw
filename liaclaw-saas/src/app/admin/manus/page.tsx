
'use client'

import { useState, useEffect } from 'react'
import { Zap, Shield, Key, ExternalLink, Cpu, Activity, Database, Terminal } from 'lucide-react'
import { updateManusAiKey, getManusAiKey } from './actions'
import { motion } from 'framer-motion'
// import { toast } from 'sonner' 

export default function ManusAiPage() {
    const [apiKey, setApiKey] = useState('')
    const [loading, setLoading] = useState(false)
    const [saving, setSaving] = useState(false)
    
    // In a real app, we'd get these from session/context
    const agencyId = 'liaclaw-pro' 
    const userId = 'system-admin'

    useEffect(() => {
        const fetchKey = async () => {
            setLoading(true)
            const key = await getManusAiKey(agencyId)
            if (key) setApiKey(key)
            setLoading(false)
        }
        fetchKey()
    }, [agencyId])

    const handleSave = async () => {
        setSaving(true)
        const result = await updateManusAiKey(agencyId, apiKey, userId)
        if (result.success) {
            // alert('Manus AI Key atualizada com sucesso!')
        } else {
            // alert('Erro ao atualizar Manus AI Key')
        }
        setSaving(false)
    }

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-1000">
            {/* Header Area */}
            <div className="flex flex-col gap-4">
                <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 w-fit">
                    <Cpu className="w-4 h-4 text-blue-400" />
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-400 font-mono">Quantum Intelligence Protocol</span>
                </div>
                
                <h2 className="text-6xl font-black tracking-tighter italic uppercase leading-none">
                    Santuário <span className="gradient-text">Manus AI</span>
                </h2>
                
                <p className="text-muted-foreground font-medium text-lg max-w-2xl leading-relaxed">
                    Integre o poder de raciocínio avançado do Manus AI diretamente no ecossistema LIA CLAW. 
                    Configure suas pontes de conexão via <span className="text-blue-400 font-bold">MCP (Model Context Protocol)</span> ou APIs diretas.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Configuration Card */}
                <motion.div 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="lg:col-span-2 glass-card p-10 rounded-[3rem] relative overflow-hidden flex flex-col justify-between border-white/10"
                >
                    <div>
                        <div className="flex items-center gap-4 mb-8">
                            <div className="w-16 h-16 bg-blue-600/20 rounded-2xl flex items-center justify-center border border-blue-500/30">
                                <Key className="w-8 h-8 text-blue-400" />
                            </div>
                            <div>
                                <h3 className="text-2xl font-black text-white italic uppercase">Chave de Integração</h3>
                                <p className="text-sm text-muted-foreground">Sua ponte segura com os servidores Manus</p>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-2">API Secret Key</label>
                                <div className="relative group">
                                    <input 
                                        type="password" 
                                        value={apiKey}
                                        onChange={(e) => setApiKey(e.target.value)}
                                        placeholder="manus_sk_..."
                                        className="w-full bg-black/40 border-2 border-white/5 rounded-2xl py-5 px-6 font-mono text-blue-400 focus:outline-none focus:border-blue-500/50 transition-all group-hover:bg-black/60"
                                    />
                                    <div className="absolute right-6 top-1/2 -translate-y-1/2 flex gap-4">
                                        <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                                    </div>
                                </div>
                            </div>
                            
                            <p className="text-[10px] text-muted-foreground italic px-2">
                                * Esta chave é criptografada com AES-256 e nunca deixa o ambiente seguro do cluster LIA CLAW.
                            </p>
                        </div>
                    </div>

                    <button 
                        onClick={handleSave}
                        disabled={saving || loading}
                        className="mt-12 w-full py-5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-2xl text-sm font-black uppercase tracking-[0.2em] transition-all shadow-xl shadow-blue-600/20 active:scale-[0.98]"
                    >
                        {saving ? 'Sincronizando...' : 'Ativar Integração Manus'}
                    </button>
                    
                    {/* Background Decor */}
                    <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-blue-600/5 rounded-full blur-[100px] pointer-events-none" />
                </motion.div>

                {/* Sidebar Info Cards */}
                <div className="flex flex-col gap-6">
                    <motion.div 
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="glass-card p-8 rounded-[2.5rem] border-white/5 flex flex-col gap-4"
                    >
                        <div className="flex items-center gap-3">
                            <Terminal className="w-5 h-5 text-purple-400" />
                            <h4 className="text-sm font-black uppercase italic tracking-widest">MCP Endpoint</h4>
                        </div>
                        <div className="bg-black/60 rounded-xl p-4 font-mono text-[10px] text-purple-300 border border-purple-500/20 break-all leading-relaxed">
                            mcp.liaclaw.ai/v1/manus/liaclaw-pro
                        </div>
                        <p className="text-[10px] text-muted-foreground leading-relaxed">
                            Use este endpoint no seu cliente Manus para expor as ferramentas e conhecimentos da agência.
                        </p>
                    </motion.div>

                    <motion.div 
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 }}
                        className="glass-card p-8 rounded-[2.5rem] border-white/5 flex flex-col gap-4"
                    >
                        <div className="flex items-center gap-3">
                            <Activity className="w-5 h-5 text-emerald-400" />
                            <h4 className="text-sm font-black uppercase italic tracking-widest">Status da Ponte</h4>
                        </div>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center text-[10px] font-bold">
                                <span className="text-muted-foreground uppercase">Latency</span>
                                <span className="text-emerald-400">14ms</span>
                            </div>
                            <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                                <div className="w-[85%] h-full bg-emerald-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]" />
                            </div>
                            <div className="flex justify-between items-center text-[10px] font-bold">
                                <span className="text-muted-foreground uppercase">Stability</span>
                                <span className="text-emerald-400">99.9%</span>
                            </div>
                        </div>
                    </motion.div>

                    <motion.div 
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                        className="glass-card p-8 rounded-[2.5rem] border-white/5 group hover:bg-white/5 transition-all cursor-pointer"
                    >
                        <div className="flex justify-between items-start">
                            <Database className="w-6 h-6 text-blue-400" />
                            <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-white transition-colors" />
                        </div>
                        <h4 className="mt-4 text-sm font-black uppercase italic tracking-widest">Documentação</h4>
                        <p className="text-[10px] text-muted-foreground mt-1 leading-relaxed">
                            Aprenda a mapear agentes LIA para tarefas no Manus.
                        </p>
                    </motion.div>
                </div>
            </div>

            {/* Bottom Section: API Usage */}
            <div className="p-12 rounded-[3.5rem] bg-linear-to-br from-blue-600/10 to-purple-600/10 border border-white/10 relative overflow-hidden group">
                <div className="flex flex-col md:flex-row justify-between items-center gap-10">
                    <div className="max-w-xl">
                        <h4 className="text-3xl font-black text-white italic uppercase mb-4">Interação via API Direta</h4>
                        <p className="text-base text-muted-foreground leading-relaxed">
                            O LIA CLAW permite que o Manus envie mensagens, agende reuniões e analise dados da agência programaticamente. 
                            Configure webhooks para receber notificações de eventos importantes.
                        </p>
                    </div>
                    <button className="px-10 py-5 bg-white text-black rounded-2xl font-black uppercase tracking-widest text-sm hover:scale-110 shadow-2xl transition-all">
                        Ver Schema API
                    </button>
                </div>
                
                {/* Visual Glitch Decor */}
                <div className="absolute top-0 right-0 w-1/2 h-full bg-[radial-gradient(circle_at_70%_50%,rgba(59,130,246,0.1),transparent_70%)] pointer-events-none" />
            </div>
        </div>
    )
}
