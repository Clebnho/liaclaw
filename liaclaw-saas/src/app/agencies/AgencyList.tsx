'use client'

import { 
    Plus, Search, Globe, ExternalLink, Edit, Trash2, Zap, 
    CreditCard, BarChart3, TrendingUp, MoreVertical, Loader2 
} from 'lucide-react';
import Link from 'next/link';
import { useState, useTransition } from 'react';
import { updateAgencySaaS, deleteAgency } from '../admin/agencies/actions';
import { motion, AnimatePresence } from 'framer-motion';

export default function AgencyList({ initialAgencies }: { initialAgencies: any[] }) {
    const [agencies, setAgencies] = useState(initialAgencies);
    const [search, setSearch] = useState('');
    const [isPending, startTransition] = useTransition();
    const [editingAgency, setEditingAgency] = useState<any>(null);

    const filteredAgencies = agencies.filter(a => 
        a.name.toLowerCase().includes(search.toLowerCase()) || 
        a.slug.toLowerCase().includes(search.toLowerCase())
    );

    const handleQuickUpdate = async (agencyId: string, credits: number, usageLimit: number) => {
        startTransition(async () => {
            await updateAgencySaaS(agencyId, { credits, usageLimit });
            // Local update for responsiveness
            setAgencies(prev => prev.map(a => a.id === agencyId ? { ...a, credits, usageLimit } : a));
            setEditingAgency(null);
        });
    };

    return (
        <div className="space-y-6">
            {/* Filter Bar */}
            <div className="flex flex-col md:flex-row items-center gap-4 bg-white/5 p-4 rounded-3xl border border-white/5 backdrop-blur-xl shadow-2xl">
                <div className="relative flex-1 w-full">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Pesquisar agência pelo nome ou slug..."
                        className="w-full bg-black/40 border-white/10 border-2 rounded-2xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10 transition-all font-medium placeholder:text-muted-foreground/50"
                    />
                </div>
                <div className="flex gap-2 w-full md:w-auto">
                    <select className="flex-1 md:flex-none bg-black/40 border-white/10 border-2 rounded-2xl px-6 py-3 text-sm focus:outline-none focus:border-blue-500/50 font-bold">
                        <option>Ativos</option>
                        <option>Suspensos</option>
                    </select>
                    <button className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-8 py-3 rounded-2xl font-bold transition-all shadow-lg shadow-blue-600/20 active:scale-95 whitespace-nowrap">
                        <Plus className="w-5 h-5" />
                        Nova Agência
                    </button>
                </div>
            </div>

            {/* Grid View for detailed stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnimatePresence mode='popLayout'>
                    {filteredAgencies.map((agency) => {
                        const usagePercent = Math.round((agency.usageCount / agency.usageLimit) * 100);
                        return (
                            <motion.div
                                layout
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                key={agency.id}
                                className="glass-card rounded-[2.5rem] p-8 border border-white/5 hover:border-blue-500/30 transition-all group relative overflow-hidden"
                            >
                                {/* Background Glow */}
                                <div className="absolute -top-24 -right-24 w-48 h-48 bg-blue-600/10 blur-[80px] pointer-events-none group-hover:bg-blue-600/20 transition-colors" />

                                <div className="flex justify-between items-start mb-6">
                                    <div className="flex items-center gap-4">
                                        <div className="w-14 h-14 rounded-2xl bg-linear-to-br from-blue-500/20 to-indigo-600/20 flex items-center justify-center border border-blue-500/20 group-hover:scale-110 transition-transform duration-500">
                                            <Globe className="w-7 h-7 text-blue-400" />
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-bold text-white tracking-tight">{agency.name}</h3>
                                            <p className="text-xs text-blue-400 font-mono tracking-widest uppercase">/{agency.slug}</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-1">
                                         <Link href={`/agencies/${agency.id}/permissions`} className="p-2.5 hover:bg-white/10 rounded-xl text-muted-foreground hover:text-white transition-all border border-transparent hover:border-white/10">
                                            <Settings2 className="w-4 h-4" />
                                        </Link>
                                    </div>
                                </div>

                                {/* Usage Stats Card */}
                                <div className="space-y-6 mt-8">
                                    <div className="bg-black/20 rounded-3xl p-5 border border-white/5">
                                        <div className="flex justify-between items-end mb-3">
                                            <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest">
                                                <TrendingUp className="w-3 h-3" />
                                                Teto de Uso
                                            </div>
                                            <span className={`text-xs font-black ${usagePercent > 80 ? 'text-red-400' : 'text-emerald-400'}`}>
                                                {agency.usageCount} / {agency.usageLimit}
                                            </span>
                                        </div>
                                        <div className="w-full bg-white/5 h-3 rounded-full overflow-hidden border border-white/5 p-0.5">
                                            <motion.div 
                                                initial={{ width: 0 }}
                                                animate={{ width: `${Math.min(usagePercent, 100)}%` }}
                                                className={`h-full rounded-full shadow-[0_0_15px_rgba(59,130,246,0.3)] transition-all duration-1000 ${
                                                    usagePercent > 80 ? 'bg-linear-to-r from-orange-500 to-red-600' : 'bg-linear-to-r from-blue-500 to-indigo-600'
                                                }`}
                                            />
                                        </div>
                                        <p className="text-[10px] text-muted-foreground mt-3 leading-relaxed">
                                            {usagePercent}% consumido no ciclo atual.
                                        </p>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-2xl p-4">
                                            <div className="flex items-center gap-2 text-[10px] font-bold text-emerald-500/70 uppercase tracking-widest mb-1">
                                                <CreditCard className="w-3 h-3" />
                                                Créditos
                                            </div>
                                            <div className="text-xl font-black text-emerald-400 tracking-tighter">
                                                ${agency.credits.toFixed(2)}
                                            </div>
                                        </div>
                                        <div className="bg-purple-500/5 border border-purple-500/10 rounded-2xl p-4">
                                            <div className="flex items-center gap-2 text-[10px] font-bold text-purple-500/70 uppercase tracking-widest mb-1">
                                                <Bot className="w-3 h-3" />
                                                Agentes
                                            </div>
                                            <div className="text-xl font-black text-purple-400 tracking-tighter">
                                                {agency._count?.agents || 0}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-8 pt-6 border-t border-white/5 flex gap-3">
                                    <button 
                                        onClick={() => setEditingAgency(agency)}
                                        className="flex-1 py-3 bg-white/5 hover:bg-white/10 rounded-2xl text-sm font-bold transition-all flex items-center justify-center gap-2"
                                    >
                                        <Zap className="w-4 h-4 text-orange-400" />
                                        Ajustar Teto
                                    </button>
                                    <button className="p-3 bg-red-500/5 hover:bg-red-500/10 rounded-2xl group/del transition-all border border-transparent hover:border-red-500/20">
                                        <Trash2 className="w-5 h-5 text-red-500/40 group-hover:text-red-500" />
                                    </button>
                                </div>
                            </motion.div>
                        )
                    })}
                </AnimatePresence>
            </div>

            {/* Quick Edit Modal */}
            <AnimatePresence>
                {editingAgency && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setEditingAgency(null)}
                            className="absolute inset-0 bg-black/80 backdrop-blur-md" 
                        />
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="relative w-full max-w-md glass-card rounded-[3rem] p-10 border border-white/10 shadow-[0_0_100px_rgba(59,130,246,0.1)]"
                        >
                            <h3 className="text-2xl font-bold mb-2">Ajustar Teto: {editingAgency.name}</h3>
                            <p className="text-sm text-muted-foreground mb-8 text-balance">Defina os novos limites operacionais e saldo de créditos para esta agência.</p>
                            
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-xs font-black uppercase tracking-widest text-muted-foreground ml-1">Créditos ($)</label>
                                    <input 
                                        type="number"
                                        defaultValue={editingAgency.credits}
                                        id="quick-credits"
                                        className="w-full bg-black/40 border-2 border-white/10 rounded-2xl px-5 py-4 text-xl font-bold focus:border-emerald-500/50 outline-none transition-all"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-black uppercase tracking-widest text-muted-foreground ml-1">Limite de Mensagens</label>
                                    <input 
                                        type="number"
                                        defaultValue={editingAgency.usageLimit}
                                        id="quick-limit"
                                        className="w-full bg-black/40 border-2 border-white/10 rounded-2xl px-5 py-4 text-xl font-bold focus:border-blue-500/50 outline-none transition-all"
                                    />
                                </div>

                                <div className="flex gap-4 pt-4">
                                    <button 
                                        onClick={() => setEditingAgency(null)}
                                        className="flex-1 py-4 bg-white/5 hover:bg-white/10 rounded-2xl font-bold transition-all"
                                    >
                                        Cancelar
                                    </button>
                                    <button 
                                        disabled={isPending}
                                        onClick={() => {
                                            const credits = parseFloat((document.getElementById('quick-credits') as HTMLInputElement).value);
                                            const limit = parseInt((document.getElementById('quick-limit') as HTMLInputElement).value);
                                            handleQuickUpdate(editingAgency.id, credits, limit);
                                        }}
                                        className="flex-1 py-4 bg-blue-600 hover:bg-blue-500 shadow-xl shadow-blue-600/20 rounded-2xl font-bold transition-all flex items-center justify-center gap-2"
                                    >
                                        {isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                                        Salvar Mudanças
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}

import { Settings2, Save } from 'lucide-react';
