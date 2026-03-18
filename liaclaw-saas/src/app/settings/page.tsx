'use client'

import { useState, useEffect } from 'react'
import { Settings, Zap, Save, Key, User, ShieldCheck, Instagram, Sparkles, Activity } from 'lucide-react'
import { getAgencyConfig, updateAgencyConfig } from '../actions'

export default function SettingsPage() {
    const [config, setConfig] = useState<any>(null)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null)

    useEffect(() => {
        loadConfig()
    }, [])

    async function loadConfig() {
        setLoading(true)
        try {
            const data = await getAgencyConfig()
            setConfig(data)
        } catch (error) {
            setMessage({ type: 'error', text: 'Erro ao carregar configurações.' })
        } finally {
            setLoading(false)
        }
    }

    async function handleSave() {
        setSaving(true)
        setMessage(null)
        try {
            await updateAgencyConfig(config)
            setMessage({ type: 'success', text: 'Configurações salvas com sucesso!' })
        } catch (error) {
            setMessage({ type: 'error', text: 'Erro ao salvar configurações.' })
        } finally {
            setSaving(false)
        }
    }

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="flex flex-col items-center gap-4 animate-pulse">
                <div className="w-16 h-16 rounded-2xl bg-orange-600/20 flex items-center justify-center">
                    <Settings className="w-8 h-8 text-orange-400" />
                </div>
                <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Sintonizando Frequências...</p>
            </div>
        </div>
    )

    return (
        <div className="p-10 max-w-5xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-1000">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="space-y-2">
                    <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/20 w-fit">
                        <Sparkles className="w-3 h-3 text-orange-400" />
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-orange-400">Core Configuration</span>
                    </div>
                    <h1 className="text-5xl font-black tracking-tighter">
                        Ajustes da <span className="gradient-text">Agência</span>
                    </h1>
                    <p className="text-muted-foreground text-lg max-w-xl">
                        Gerencie suas chaves de API individuais e limites de processamento da LIA CLAW.
                    </p>
                </div>
                
                <button 
                    onClick={handleSave} 
                    disabled={saving} 
                    className="group relative px-10 py-5 bg-orange-600 hover:bg-orange-500 text-white rounded-[2rem] font-black transition-all shadow-2xl shadow-orange-600/20 active:scale-95 disabled:opacity-50 overflow-hidden"
                >
                    <div className="absolute inset-0 bg-linear-to-r from-white/0 via-white/10 to-white/0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                    <div className="flex items-center gap-3">
                        {saving ? <Activity className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                        {saving ? 'PROCESSANDO...' : 'SALVAR ALTERAÇÕES'}
                    </div>
                </button>
            </div>

            {message && (
                <div className={`p-6 rounded-3xl border animate-in zoom-in duration-300 flex items-center gap-4 ${
                    message.type === 'success' 
                    ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                    : 'bg-red-500/10 border-red-500/20 text-red-400'
                }`}>
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${message.type === 'success' ? 'bg-emerald-500/20' : 'bg-red-500/20'}`}>
                        <ShieldCheck className="w-5 h-5" />
                    </div>
                    <span className="font-bold text-sm tracking-tight">{message.text}</span>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Apify - Advanced Scraper */}
                <div className="glass-card p-10 rounded-[3rem] space-y-8 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 blur-3xl rounded-full" />
                    
                    <div className="flex items-center gap-6">
                        <div className="w-16 h-16 rounded-[1.5rem] bg-orange-500/10 flex items-center justify-center border border-orange-500/20 shadow-lg group-hover:rotate-6 transition-transform">
                            <Instagram className="w-8 h-8 text-orange-500" />
                        </div>
                        <div>
                            <h3 className="text-2xl font-black tracking-tight uppercase">Apify Engine</h3>
                            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Scraping & Intelligence</p>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <div className="space-y-3">
                            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground block ml-2">Apify API Token</label>
                            <div className="relative group/input">
                                <Key className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-orange-500/50 group-hover/input:text-orange-500 transition-colors" />
                                <input 
                                    type="password"
                                    value={config?.apifyKey || ''}
                                    onChange={(e) => setConfig({ ...config, apifyKey: e.target.value })}
                                    placeholder="apify_api_XXXXXXXXXXXX"
                                    className="w-full bg-black/40 border border-white/5 focus:border-orange-500/50 rounded-2xl py-5 pl-14 pr-6 text-sm font-medium outline-hidden transition-all placeholder:text-white/10"
                                />
                            </div>
                        </div>

                        <div className="space-y-3">
                            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground block ml-2">User ID (Identity)</label>
                            <div className="relative group/input">
                                <User className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-orange-500/50 group-hover/input:text-orange-500 transition-colors" />
                                <input 
                                    value={config?.apifyUserId || ''}
                                    onChange={(e) => setConfig({ ...config, apifyUserId: e.target.value })}
                                    placeholder="CObffYLPQXnAerXP8"
                                    className="w-full bg-black/40 border border-white/5 focus:border-orange-500/50 rounded-2xl py-5 pl-14 pr-6 text-sm font-medium outline-hidden transition-all placeholder:text-white/10"
                                />
                            </div>
                        </div>
                    </div>
                    
                    <div className="p-4 rounded-2xl bg-orange-500/5 border border-orange-500/10">
                        <p className="text-[10px] leading-relaxed text-orange-400 font-bold">
                            💡 Use esta chave para permitir que seu agente analise perfis do Instagram e busque notícias em tempo real.
                        </p>
                    </div>
                </div>

                {/* Integration Stack */}
                <div className="space-y-8">
                    {/* Manus AI */}
                    <div className="glass-card p-10 rounded-[3rem] space-y-6 relative overflow-hidden group">
                        <div className="flex items-center justify-between mb-2">
                             <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                                    <Zap className="w-6 h-6 text-blue-500" />
                                </div>
                                <h4 className="text-xl font-black tracking-tight uppercase">Manus AI Core</h4>
                             </div>
                             <div className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
                                <span className="text-[8px] font-black text-emerald-500 uppercase tracking-widest">Ativo</span>
                             </div>
                        </div>
                        
                        <div className="space-y-3">
                            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground block ml-2">Manus API Key</label>
                            <div className="relative group/input">
                                <Key className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-500/50" />
                                <input 
                                    type="password"
                                    value={config?.manusAiKey || ''}
                                    onChange={(e) => setConfig({ ...config, manusAiKey: e.target.value })}
                                    placeholder="sk-manus-XXXXXXXXXXXXXXXX"
                                    className="w-full bg-black/40 border border-white/5 focus:border-blue-500/50 rounded-2xl py-5 pl-14 pr-6 text-sm font-medium outline-hidden transition-all"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Operational Limits */}
                    <div className="glass-card p-10 rounded-[3rem] space-y-8 bg-zinc-900/40">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center border border-white/10">
                                <ShieldCheck className="w-6 h-6 text-zinc-400" />
                            </div>
                            <h4 className="text-xl font-black tracking-tight uppercase">Cota & Limites</h4>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="p-6 rounded-3xl bg-white/3 border border-white/5 space-y-1 transition-all hover:bg-white/5">
                                <p className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em]">Cota Mensal</p>
                                <p className="text-3xl font-black">{config?.usageLimit}</p>
                            </div>
                            <div className="p-6 rounded-3xl bg-white/3 border border-white/5 space-y-1 transition-all hover:bg-white/5">
                                <p className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em]">Crédito Atual</p>
                                <p className="text-3xl font-black text-emerald-400">R$ {config?.credits?.toFixed(2)}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
