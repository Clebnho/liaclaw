'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { Bot, Save, X, BrainCircuit, Sparkles, MessageSquareCode, Layers, Search, Shield } from 'lucide-react'
import { createAgent } from '../actions'

export default function AgentCreateForm({ 
    providers, 
    possibleParents, 
    targetAgencyId,
    isMaster,
    agencies 
}: { 
    providers: any[], 
    possibleParents: any[],
    targetAgencyId: string,
    isMaster: boolean,
    agencies: any[]
}) {
    const router = useRouter()
    const [isPending, startTransition] = useTransition()
    const [formData, setFormData] = useState({
        name: '',
        role: '',
        prompt: '',
        aiProviderId: providers[0]?.id || '',
        fallbackProviderId: '',
        parentAgentId: '',
        agencyId: targetAgencyId
    })

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        startTransition(async () => {
            try {
                const fd = new FormData()
                Object.entries(formData).forEach(([key, value]) => fd.append(key, value))
                await createAgent(fd)
                router.push(isMaster ? `/agents?agencyId=${formData.agencyId}` : '/agents')
                router.refresh()
            } catch (error: any) {
                alert(error.message)
            }
        })
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-3xl font-black tracking-tight flex items-center gap-3">
                        <Bot className="w-8 h-8 text-blue-500" />
                        Criar Novo <span className="gradient-text">Especialista</span>
                    </h2>
                    <p className="text-muted-foreground mt-1">Configure a identidade e comportamento do novo agente.</p>
                </div>
                <div className="flex gap-3">
                    <button
                        type="button"
                        onClick={() => router.back()}
                        className="flex items-center gap-2 px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 transition-all text-sm font-semibold"
                    >
                        <X className="w-4 h-4" />
                        Cancelar
                    </button>
                    <button
                        type="submit"
                        disabled={isPending}
                        className="flex items-center gap-2 px-8 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 transition-all text-sm font-bold shadow-lg shadow-blue-600/20 active:scale-95 disabled:opacity-50"
                    >
                        {isPending ? <span className="animate-spin mr-2 text-white">⏳</span> : <Save className="w-4 h-4" />}
                        Criar Agente
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Essential Config */}
                <div className="lg:col-span-2 space-y-8">
                    <div className="glass-card rounded-3xl p-8 space-y-6">
                        <h3 className="text-xl font-bold flex items-center gap-2 text-blue-500">
                            <Bot className="w-5 h-5" /> Identidade do Agente
                        </h3>
                        
                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-xs font-black uppercase text-muted-foreground ml-1">Nome do Agente</label>
                                <input
                                    required
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full bg-black/40 border border-white/10 rounded-2xl px-5 py-4 focus:ring-2 focus:ring-blue-500/50 outline-none transition-all"
                                    placeholder="Ex: LIA Estrategista v2"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black uppercase text-muted-foreground ml-1">Especialidade / Cargo</label>
                                <input
                                    required
                                    value={formData.role}
                                    onChange={e => setFormData({ ...formData, role: e.target.value })}
                                    className="w-full bg-black/40 border border-white/10 rounded-2xl px-5 py-4 focus:ring-2 focus:ring-blue-500/50 outline-none transition-all"
                                    placeholder="Ex: Especialista em Tráfego Pago"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-black uppercase text-muted-foreground ml-1">Instruções de Sistema (Prompt)</label>
                            <div className="relative">
                                <MessageSquareCode className="absolute left-4 top-5 w-5 h-5 text-purple-500" />
                                <textarea
                                    required
                                    rows={8}
                                    value={formData.prompt}
                                    onChange={e => setFormData({ ...formData, prompt: e.target.value })}
                                    className="w-full bg-black/40 border border-white/10 rounded-3xl pl-12 pr-5 py-5 text-sm focus:ring-2 focus:ring-purple-500/50 outline-none resize-none transition-all font-mono"
                                    placeholder="Defina as diretrizes, tom de voz e objetivos deste agente..."
                                />
                            </div>
                        </div>
                    </div>

                    <div className="glass-card rounded-3xl p-8 space-y-6">
                        <h3 className="text-xl font-bold flex items-center gap-2 text-purple-500">
                            <BrainCircuit className="w-5 h-5" /> Inteligência e Hierarquia
                        </h3>

                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-xs font-black uppercase text-muted-foreground ml-1">Provider & Modelo</label>
                                <select
                                    required
                                    value={formData.aiProviderId}
                                    onChange={e => setFormData({ ...formData, aiProviderId: e.target.value })}
                                    className="w-full bg-black/40 border border-white/10 rounded-2xl px-5 py-4 focus:ring-2 focus:ring-blue-500/50 outline-none appearance-none transition-all"
                                >
                                    {providers.map(p => (
                                        <option key={p.id} value={p.id}>{p.name} ({p.model})</option>
                                    ))}
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-black uppercase text-muted-foreground ml-1">Sub-agente de? (Opcional)</label>
                                <select
                                    value={formData.parentAgentId}
                                    onChange={e => setFormData({ ...formData, parentAgentId: e.target.value })}
                                    className="w-full bg-black/40 border border-white/10 rounded-2xl px-5 py-4 focus:ring-2 focus:ring-blue-500/50 outline-none appearance-none transition-all"
                                >
                                    <option value="">Nenhum (Estrategista Top-Level)</option>
                                    {possibleParents.map(p => (
                                        <option key={p.id} value={p.id}>{p.name} ({p.role})</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Sidebar Config */}
                <div className="space-y-8">
                    {isMaster && (
                        <div className="glass-card rounded-3xl p-8 bg-emerald-500/5 border-emerald-500/20 space-y-4">
                            <div className="flex items-center gap-2 text-emerald-400 font-bold mb-2">
                                <Layers className="w-5 h-5" />
                                <h3>Alvo Multitenancy</h3>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase text-muted-foreground">Vincular à Agência</label>
                                <select
                                    value={formData.agencyId}
                                    onChange={e => setFormData({ ...formData, agencyId: e.target.value })}
                                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-emerald-500/50 outline-none"
                                >
                                    {agencies.map(a => (
                                        <option key={a.id} value={a.id}>{a.name}</option>
                                    ))}
                                </select>
                            </div>
                            <p className="text-[10px] text-muted-foreground italic">Como Admin Master, você pode criar agentes para qualquer empresa.</p>
                        </div>
                    )}

                    <div className="glass-card rounded-3xl p-8 space-y-4">
                        <div className="flex items-center gap-2 text-amber-500 font-bold mb-2">
                            <Shield className="w-5 h-5" />
                            <h3>Auto-Fallback</h3>
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase text-muted-foreground">Provedor de Segurança</label>
                            <select
                                value={formData.fallbackProviderId}
                                onChange={e => setFormData({ ...formData, fallbackProviderId: e.target.value })}
                                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-amber-500/50 outline-none"
                            >
                                <option value="">Desativado</option>
                                {providers.map(p => (
                                    <option key={p.id} value={p.id}>{p.name}</option>
                                ))}
                            </select>
                        </div>
                        <p className="text-[10px] text-muted-foreground italic">Ativado se o modelo principal atingir limites de crédito ou rate limits.</p>
                    </div>

                    <div className="p-6 bg-blue-600/5 rounded-3xl border border-blue-500/20">
                        <h4 className="font-bold flex items-center gap-2 text-blue-400 mb-2">
                            <Sparkles className="w-4 h-4" /> Dica de Ouro
                        </h4>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                            Para criar um **Orquestrador**, não selecione nenhum "Agente Pai". Para um **Sub-agente**, vincule-o ao seu superior direto.
                        </p>
                    </div>
                </div>
            </div>
        </form>
    )
}
