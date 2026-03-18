'use client';

import { useState, useEffect, use } from 'react';
import { 
    Shield, Save, ArrowLeft, CheckCircle2, XCircle, 
    Bot, Users, Zap, Layers, MessageSquare, ShieldAlert,
    Loader2, Check, RefreshCcw
} from 'lucide-react';
import { getAgencyPermissions, updateAgencyPermissions } from '../../../actions';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';

export default function PermissionsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id: agencyId } = use(params);
    const [permissions, setPermissions] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState('');

    useEffect(() => {
        async function load() {
            const data = await getAgencyPermissions(agencyId);
            setPermissions(data);
            setLoading(false);
        }
        load();
    }, [agencyId]);

    const handleToggle = (key: string) => {
        setPermissions((prev: any) => ({
            ...prev,
            [key]: !prev[key]
        }));
    };

    const handleToggleCategory = (keys: string[], state: boolean) => {
        setPermissions((prev: any) => {
            const next = { ...prev };
            keys.forEach(k => next[k] = state);
            return next;
        });
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const { id, agencyId: aid, ...dataToSave } = permissions;
            await updateAgencyPermissions(agencyId, dataToSave);
            setMessage('Permissões do teto operacional atualizadas!');
            setTimeout(() => setMessage(''), 4000);
        } catch (error) {
            console.error(error);
            setMessage('Erro crítico ao salvar permissões.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
            <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
            <p className="text-muted-foreground font-black uppercase tracking-widest text-[10px]">Criptografando Acessos...</p>
        </div>
    );

    const categories = [
        { 
            title: 'Agentes de Inteligência', 
            icon: Bot, 
            color: 'text-orange-400',
            bg: 'bg-orange-400/10',
            keys: [
                { id: 'canViewAgents', label: 'Visualizar Agentes' },
                { id: 'canCreateAgents', label: 'Criar Novos Agentes' },
                { id: 'canEditAgents', label: 'Editar Configurações' },
                { id: 'canDeleteAgents', label: 'Remover Agentes' }
            ] 
        },
        { 
            title: 'Hierarquia & Orquestração', 
            icon: Layers, 
            color: 'text-indigo-400',
            bg: 'bg-indigo-400/10',
            keys: [
                { id: 'canViewSubAgents', label: 'Visualizar Sub-Agentes' },
                { id: 'canCreateSubAgents', label: 'Configurar Hierarquia' },
                { id: 'canEditSubAgents', label: 'Vincular Mestres' },
                { id: 'canDeleteSubAgents', label: 'Romper Vínculos' }
            ] 
        },
        { 
            title: 'Skills & Conhecimento', 
            icon: Zap, 
            color: 'text-purple-400',
            bg: 'bg-purple-400/10',
            keys: [
                { id: 'canViewSkills', label: 'Consultar Brain' },
                { id: 'canCreateSkills', label: 'Treinar Novas Skills' },
                { id: 'canEditSkills', label: 'Modificar Comportamento' },
                { id: 'canDeleteSkills', label: 'Apagar Memórias' }
            ] 
        },
        { 
            title: 'Canais de Entrada', 
            icon: MessageSquare, 
            color: 'text-emerald-400',
            bg: 'bg-emerald-400/10',
            keys: [
                { id: 'canViewChannels', label: 'Monitorar Canais' },
                { id: 'canConnectChannels', label: 'Conectar Telegram/WA' },
                { id: 'canEditChannels', label: 'Configurar Whitelist' },
                { id: 'canDeleteChannels', label: 'Desconectar Bots' }
            ] 
        },
        { 
            title: 'Segurança & Auditoria', 
            icon: ShieldAlert, 
            color: 'text-red-400',
            bg: 'bg-red-400/10',
            keys: [
                { id: 'canViewUsers', label: 'Ver Colaboradores' },
                { id: 'canCreateUsers', label: 'Convidar Membros' },
                { id: 'canEditUsers', label: 'Alterar Cargos' },
                { id: 'canDeleteUsers', label: 'Revogar Acessos' }
            ] 
        },
        { 
            title: 'Ferramentas de Sistema', 
            icon: RefreshCcw, 
            color: 'text-blue-400',
            bg: 'bg-blue-400/10',
            keys: [
                { id: 'canViewTools', label: 'Explorar Marketplace' },
                { id: 'canActivateTools', label: 'Habilitar Ferramentas' },
                { id: 'canCreateTools', label: 'Customizar Ferramentas' },
                { id: 'canDeleteTools', label: 'Remover Integrações' }
            ] 
        },
    ];

    return (
        <div className="space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-1000">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                <div className="space-y-6">
                    <Link href="/agencies" className="group flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground hover:text-blue-400 transition-all w-fit">
                        <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-blue-400/10 transition-colors">
                            <ArrowLeft className="w-4 h-4" />
                        </div>
                        Voltar para o Hub
                    </Link>
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                             <Shield className="w-8 h-8 text-blue-500" />
                             <h2 className="text-5xl font-black tracking-tighter">
                                Teto de <span className="gradient-text">Permissões</span>
                            </h2>
                        </div>
                        <p className="text-muted-foreground font-medium max-w-xl leading-relaxed">
                            Controle granular de acesso. Estas configurações definem o que os usuários desta agência podem realizar no ecossistema LIA CLAW.
                        </p>
                    </div>
                </div>
                
                <div className="flex gap-4 w-full md:w-auto">
                    <button 
                        onClick={handleSave}
                        disabled={saving}
                        className="flex-1 md:flex-none flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white px-10 py-5 rounded-4xl font-black text-sm transition-all shadow-2xl shadow-blue-500/20 active:scale-95 group"
                    >
                        {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5 group-hover:rotate-12 transition-transform" />}
                        {saving ? 'Criptografando...' : 'Salvar Alterações'}
                    </button>
                </div>
            </div>

            <AnimatePresence>
                {message && (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className={`p-6 rounded-3xl flex items-center gap-4 border ${message.includes('Erro') ? 'bg-red-500/5 text-red-500 border-red-500/20' : 'bg-emerald-500/5 text-emerald-500 border-emerald-500/20'}`}
                    >
                        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${message.includes('Erro') ? 'bg-red-500/10' : 'bg-emerald-500/10'}`}>
                            {message.includes('Erro') ? <ShieldAlert className="w-6 h-6" /> : <CheckCircle2 className="w-6 h-6" />}
                        </div>
                        <span className="font-bold text-sm tracking-tight">{message}</span>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-8">
                {categories.map((cat, idx) => (
                    <motion.div 
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        key={cat.title} 
                        className="glass-card rounded-[3rem] p-10 border border-white/5 hover:border-blue-500/20 transition-all group overflow-hidden relative"
                    >
                        <div className={`absolute top-0 right-0 w-32 h-32 ${cat.bg.replace('/10', '/5')} blur-[80px] pointer-events-none group-hover:opacity-100 opacity-50 transition-opacity`} />

                        <div className="flex items-center justify-between mb-8 pb-6 border-b border-white/5 relative z-10">
                            <div className="flex items-center gap-4">
                                <div className={`w-12 h-12 ${cat.bg} rounded-2xl flex items-center justify-center border border-white/5`}>
                                    <cat.icon className={`w-6 h-6 ${cat.color}`} />
                                </div>
                                <h3 className="text-lg font-black tracking-tight">{cat.title}</h3>
                            </div>
                            <div className="flex gap-1">
                                <button 
                                    onClick={() => handleToggleCategory(cat.keys.map(k => k.id), true)}
                                    className="p-1.5 hover:bg-white/5 rounded-lg text-[9px] font-black uppercase tracking-tighter text-blue-400/50 hover:text-blue-400 transition-colors"
                                >
                                    Liga
                                </button>
                                <button 
                                    onClick={() => handleToggleCategory(cat.keys.map(k => k.id), false)}
                                    className="p-1.5 hover:bg-white/5 rounded-lg text-[9px] font-black uppercase tracking-tighter text-red-400/50 hover:text-red-400 transition-colors"
                                >
                                    Desl
                                </button>
                            </div>
                        </div>

                        <div className="space-y-4 relative z-10">
                            {cat.keys.map((keyObj) => (
                                <div 
                                    key={keyObj.id} 
                                    onClick={() => handleToggle(keyObj.id)}
                                    className="flex items-center justify-between p-4 rounded-2xl hover:bg-white/5 cursor-pointer transition-all border border-transparent hover:border-white/5 group/row"
                                >
                                    <span className="text-sm font-bold text-muted-foreground group-hover/row:text-white transition-colors">
                                        {keyObj.label}
                                    </span>
                                    <button
                                        className={`w-14 h-7 rounded-full transition-all relative overflow-hidden border-2 ${permissions[keyObj.id] ? 'bg-blue-600 border-blue-500 shadow-[0_0_20px_rgba(37,99,235,0.3)]' : 'bg-black/40 border-white/10'}`}
                                    >
                                        <div className={`absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white transition-all shadow-lg ${permissions[keyObj.id] ? 'left-8' : 'left-1.5'}`} />
                                        {permissions[keyObj.id] && (
                                            <Check className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 text-white" />
                                        )}
                                    </button>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Warning card for safety */}
            <div className="bg-amber-500/5 border border-amber-500/10 rounded-[2.5rem] p-10 flex items-center gap-8 relative overflow-hidden">
                <div className="w-16 h-16 rounded-full bg-amber-500/10 flex items-center justify-center shrink-0 border border-amber-500/20">
                    <ShieldAlert className="text-amber-500 w-8 h-8" />
                </div>
                <div>
                    <h4 className="font-black uppercase tracking-widest text-xs text-amber-500 mb-2">Alerta de Segurança</h4>
                    <p className="text-sm text-amber-500/60 leading-relaxed font-medium">
                        Alterações no teto de permissões entram em vigor imediatamente para todos os funcionários desta agência. Certifique-se de que a agência possui os créditos necessários para as operações que você está habilitando.
                    </p>
                </div>
            </div>
        </div>
    );
}

import { ArrowLeft as ArrowLeftIcon } from 'lucide-react';
