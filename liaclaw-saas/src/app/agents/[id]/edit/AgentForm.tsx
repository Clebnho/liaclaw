'use client'

import { useRouter } from 'next/navigation'
import { BrainCircuit, Save, X, Bot, Sparkles, MessageSquareCode, MessageSquare, Settings2 } from 'lucide-react'
import { updateAgent } from '../../actions'
import TestChat from './TestChat'
import { useState } from 'react'

interface AgentFormProps {
    agent: any
    providers: any[]
}

export default function AgentForm({ agent, providers }: AgentFormProps) {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [activeTab, setActiveTab] = useState<'config' | 'test'>('config')

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setLoading(true)
        const formData = new FormData(e.currentTarget)
        await updateAgent(agent.id, formData)
        setLoading(false)
        router.push('/agents')
        router.refresh()
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-8">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold tracking-tight">
                    Editar Agente: <span className="gradient-text">{agent.name}</span>
                </h2>
                <div className="flex gap-3">
                    <div className="bg-white/5 p-1 rounded-xl flex">
                        <button
                            type="button"
                            onClick={() => setActiveTab('config')}
                            className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'config' ? 'bg-blue-600 text-white' : 'text-muted-foreground hover:text-white'
                                }`}
                        >
                            <Settings2 className="w-4 h-4 inline mr-2" />
                            Configurar
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab('test')}
                            className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'test' ? 'bg-blue-600 text-white' : 'text-muted-foreground hover:text-white'
                                }`}
                        >
                            <MessageSquare className="w-4 h-4 inline mr-2" />
                            Testar Agente
                        </button>
                    </div>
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
                        disabled={loading}
                        className="flex items-center gap-2 px-8 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 transition-all text-sm font-bold shadow-lg shadow-blue-600/20 active:scale-95 disabled:opacity-50"
                    >
                        {loading ? (
                            <span className="animate-spin mr-2">⏳</span>
                        ) : (
                            <Save className="w-4 h-4" />
                        )}
                        Salvar Alterações
                    </button>
                </div>
            </div>

            {activeTab === 'config' ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    {/* Basic Config */}
                    <div className="glass-card rounded-3xl p-8 space-y-6">
                        <div className="flex items-center gap-3 mb-2 text-blue-500">
                            <Bot className="w-6 h-6" />
                            <h3 className="text-xl font-bold">Identidade & Modelo</h3>
                        </div>

                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-muted-foreground ml-1">Nome do Agente</label>
                                <input
                                    name="name"
                                    defaultValue={agent.name}
                                    required
                                    className="w-full bg-black/20 border border-white/10 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-blue-500/50 outline-none transition-all"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-muted-foreground ml-1">Cargo / Especialidade</label>
                                <input
                                    name="role"
                                    defaultValue={agent.role}
                                    placeholder="Ex: Consultor de Vendas"
                                    className="w-full bg-black/20 border border-white/10 rounded-2xl px-5 py-4 text-sm focus:ring-2 focus:ring-blue-500/50 outline-none transition-all"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-muted-foreground ml-1">Provedor de IA (Cérebro Principal)</label>
                                <div className="relative">
                                    <BrainCircuit className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-blue-500" />
                                    <select
                                        name="aiProviderId"
                                        defaultValue={agent.aiProviderId}
                                        className="w-full bg-black/20 border border-white/10 rounded-2xl pl-12 pr-5 py-4 text-sm focus:ring-2 focus:ring-blue-500/50 outline-none appearance-none transition-all"
                                    >
                                        {providers.map((p) => (
                                            <option key={p.id} value={p.id}>
                                                {p.name} ({p.model})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-muted-foreground ml-1">Provedor de IA (Backup / Fallback)</label>
                                <div className="relative">
                                    <Sparkles className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-amber-500" />
                                    <select
                                        name="fallbackProviderId"
                                        defaultValue={agent.fallbackProviderId || ''}
                                        className="w-full bg-black/20 border border-white/10 rounded-2xl pl-12 pr-5 py-4 text-sm focus:ring-2 focus:ring-amber-500/50 outline-none appearance-none transition-all"
                                    >
                                        <option value="">Nenhum (Desativado)</option>
                                        {providers.map((p) => (
                                            <option key={p.id} value={p.id}>
                                                {p.name} ({p.model})
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <p className="text-[10px] text-muted-foreground ml-1 italic">
                                    Será usado automaticamente se o principal atingir limites (Rate Limit).
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Prompt Config */}
                    <div className="glass-card rounded-3xl p-8 space-y-6">
                        <div className="flex items-center gap-3 mb-2 text-purple-500">
                            <Sparkles className="w-6 h-6" />
                            <h3 className="text-xl font-bold">Comportamento (System Prompt)</h3>
                        </div>

                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-muted-foreground ml-1 flex justify-between">
                                    <span>Instruções de Sistema</span>
                                    <span className="text-[10px] uppercase tracking-widest text-blue-500 font-bold">AI Native</span>
                                </label>
                                <div className="relative">
                                    <MessageSquareCode className="absolute left-4 top-5 w-5 h-5 text-purple-500" />
                                    <textarea
                                        name="prompt"
                                        defaultValue={agent.prompt}
                                        rows={10}
                                        className="w-full bg-black/20 border border-white/10 rounded-3xl pl-12 pr-5 py-5 text-sm focus:ring-2 focus:ring-purple-500/50 outline-none resize-none transition-all font-mono"
                                        placeholder="Defina como o agente deve agir, tom de voz, restrições e objetivos..."
                                    />
                                </div>
                            </div>

                            <p className="text-xs text-muted-foreground flex items-center gap-2 bg-purple-500/5 p-4 rounded-xl border border-purple-500/10">
                                <Sparkles className="w-4 h-4 text-purple-500 shrink-0" />
                                Dica: Seja específico sobre o que o agente PODE e NÃO PODE fazer para garantir a melhor experiência.
                            </p>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-right-4 duration-500">
                    <TestChat agentId={agent.id} />
                </div>
            )}
        </form>
    )
}
