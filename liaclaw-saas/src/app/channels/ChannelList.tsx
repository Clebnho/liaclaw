'use client'

import { 
    Send, MessageSquare, Instagram, Facebook, Plus, 
    ShieldCheck, Trash2, Settings2, Save, X, Loader2,
    CheckCircle2, AlertCircle, Bot, UserPlus, Fingerprint
} from 'lucide-react';
import { useState, useTransition } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { deleteChannel, updateChannel } from './actions';

export default function ChannelList({ initialChannels, availableAgents }: { initialChannels: any[], availableAgents: any[] }) {
    const [channels, setChannels] = useState(initialChannels);
    const [isPending, startTransition] = useTransition();
    const [configChannel, setConfigChannel] = useState<any>(null);

    const typeMeta: Record<string, any> = {
        'TELEGRAM': { icon: Send, color: 'text-blue-400', bg: 'bg-blue-400/10' },
        'WHATSAPP': { icon: MessageSquare, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
        'INSTAGRAM': { icon: Instagram, color: 'text-pink-400', bg: 'bg-pink-400/10' },
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Tem certeza que deseja excluir este canal?')) return;
        startTransition(async () => {
            await deleteChannel(id);
            setChannels(prev => prev.filter(c => c.id !== id));
        });
    };

    const handleSaveConfig = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        const name = formData.get('name') as string;
        const agentId = formData.get('agentId') as string;
        const whitelistStr = formData.get('whitelist') as string;
        const whitelist = whitelistStr.split('\n').map(s => s.trim()).filter(s => s.length > 0);

        startTransition(async () => {
            const updated = await updateChannel(configChannel.id, {
                name,
                agentId: agentId || null,
                whitelist
            });
            setChannels(prev => prev.map(c => c.id === updated.id ? { ...updated, agent: availableAgents.find(a => a.id === agentId) } : c));
            setConfigChannel(null);
        });
    };

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <AnimatePresence mode="popLayout">
                    {channels.map((channel) => {
                        const meta = typeMeta[channel.type] || typeMeta['TELEGRAM'];
                        return (
                            <motion.div
                                layout
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                key={channel.id}
                                className="glass-card rounded-[3rem] p-10 border border-white/5 hover:border-blue-500/30 transition-all group relative overflow-hidden flex flex-col"
                            >
                                <div className="absolute -top-24 -right-24 w-48 h-48 bg-blue-600/5 blur-[80px] pointer-events-none group-hover:bg-blue-600/10 transition-colors" />

                                <div className="flex justify-between items-start mb-8">
                                    <div className="flex items-center gap-6">
                                        <div className={`w-16 h-16 ${meta.bg} rounded-3xl flex items-center justify-center border border-white/5 group-hover:scale-110 transition-transform duration-500 shadow-lg`}>
                                            <meta.icon className={`${meta.color} w-8 h-8`} />
                                        </div>
                                        <div>
                                            <h3 className="text-2xl font-black text-white tracking-tight">{channel.name}</h3>
                                            <div className="flex items-center gap-2 mt-1">
                                                <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                                                <span className="text-[10px] uppercase font-black tracking-widest text-emerald-500/80">Ativo / Online</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <button 
                                            onClick={() => setConfigChannel(channel)}
                                            className="p-3 bg-white/5 hover:bg-white/10 border border-white/5 rounded-2xl text-muted-foreground hover:text-white transition-all"
                                        >
                                            <Settings2 className="w-5 h-5" />
                                        </button>
                                        <button 
                                            onClick={() => handleDelete(channel.id)}
                                            className="p-3 bg-red-500/5 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 rounded-2xl text-red-500/40 hover:text-red-500 transition-all"
                                        >
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                                    <div className="bg-black/20 rounded-3xl p-5 border border-white/5 flex flex-col">
                                        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-3">
                                            <Bot className="w-3 h-3 text-blue-400" />
                                            Agente Responsável
                                        </div>
                                        <div className="font-bold text-sm text-blue-300">
                                            {channel.agent?.name || 'Não vinculado'}
                                        </div>
                                    </div>
                                    <div className="bg-black/20 rounded-3xl p-5 border border-white/5 flex flex-col">
                                        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-3">
                                            <ShieldCheck className="w-3 h-3 text-emerald-400" />
                                            Whitelist
                                        </div>
                                        <div className="font-bold text-sm text-emerald-300">
                                            {channel.whitelist?.length || 0} IDs autorizados
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-auto space-y-4">
                                     <button 
                                        onClick={() => setConfigChannel(channel)}
                                        className="w-full py-4 bg-white/5 hover:bg-white/10 rounded-2xl text-sm font-bold transition-all flex items-center justify-center gap-3 border border-white/5 hover:border-white/10"
                                    >
                                        <Fingerprint className="w-4 h-4 text-blue-400" />
                                        Configurações Avançadas
                                    </button>
                                </div>

                                <meta.icon className="absolute -bottom-8 -right-8 w-40 h-40 opacity-[0.02] rotate-12 pointer-events-none group-hover:rotate-0 transition-transform duration-1000" />
                            </motion.div>
                        );
                    })}
                </AnimatePresence>
            </div>

            {/* Config Modal */}
            <AnimatePresence>
                {configChannel && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setConfigChannel(null)}
                            className="absolute inset-0 bg-black/90 backdrop-blur-xl" 
                        />
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.9, y: 30 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 30 }}
                            className="relative w-full max-w-2xl glass-card rounded-[3.5rem] p-12 border border-white/10 shadow-[0_0_150px_rgba(59,130,246,0.1)] overflow-hidden"
                        >
                            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/5 blur-[100px] pointer-events-none" />
                            
                            <div className="flex justify-between items-center mb-10 relative z-10">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-2xl bg-blue-600/10 flex items-center justify-center border border-blue-600/20">
                                        <Settings2 className="w-6 h-6 text-blue-500" />
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-black tracking-tight">Configurar Canal</h3>
                                        <p className="text-sm text-muted-foreground">{configChannel.type} • {configChannel.name}</p>
                                    </div>
                                </div>
                                <button onClick={() => setConfigChannel(null)} className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl transition-all">
                                    <X className="w-6 h-6" />
                                </button>
                            </div>
                            
                            <form onSubmit={handleSaveConfig} className="space-y-8 relative z-10">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-2">Apelido do Canal</label>
                                        <input 
                                            name="name"
                                            defaultValue={configChannel.name}
                                            required
                                            className="w-full bg-black/40 border-2 border-white/10 rounded-3xl px-6 py-4 text-sm font-bold focus:border-blue-500/50 outline-none transition-all"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-2">Agente Vinculado</label>
                                        <select 
                                            name="agentId"
                                            defaultValue={configChannel.agentId || ''}
                                            className="w-full bg-black/40 border-2 border-white/10 rounded-3xl px-6 py-4 text-sm font-bold focus:border-blue-500/50 outline-none transition-all appearance-none"
                                        >
                                            <option value="">Nenhum</option>
                                            {availableAgents.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                                        </select>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <label className="flex items-center justify-between ml-2">
                                        <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                                            <UserPlus className="w-3 h-3 text-emerald-400" />
                                            Whitelist de Acesso (IDs do Telegram)
                                        </span>
                                        <span className="text-[9px] font-bold text-emerald-500/80 bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/10 uppercase tracking-widest">Altamente Seguro</span>
                                    </label>
                                    <textarea 
                                        name="whitelist"
                                        rows={4}
                                        defaultValue={configChannel.whitelist?.join('\n')}
                                        placeholder="Um ID por linha... ex: 12345678"
                                        className="w-full bg-black/40 border-2 border-white/10 rounded-4xl px-6 py-5 text-sm font-mono focus:border-emerald-500/50 outline-none transition-all resize-none"
                                    />
                                    <p className="text-[9px] text-muted-foreground px-2 leading-relaxed">
                                        Apenas os IDs listados acima poderão interagir com o bot. Se deixar vazio, qualquer usuário que encontrar o link do bot poderá enviar mensagens (conforme as configurações globais).
                                    </p>
                                </div>

                                <div className="flex gap-4 pt-4">
                                    <button 
                                        type="submit"
                                        disabled={isPending}
                                        className="flex-1 py-5 bg-blue-600 hover:bg-blue-500 shadow-2xl shadow-blue-600/20 rounded-3xl font-bold transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50"
                                    >
                                        {isPending ? <Loader2 className="w-6 h-6 animate-spin" /> : <Save className="w-6 h-6" />}
                                        Salvar Alterações do Canal
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}

import { Settings2 as Settings2Icon } from 'lucide-react';
