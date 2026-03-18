'use client';

import { useState } from 'react';
import { 
    Globe, Bot, Zap, Shield, Search, Check, 
    ArrowRight, Loader2, Instagram, Layout, 
    MessageSquare, TrendingUp, DollarSign, Cpu
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { processAgencyDiscovery, createAgencyWithAdmin } from '@/app/admin/agencies/actions'; 
import { useTransition } from 'react';

export default function AgencyWizard({ onSuccess, onCancel }: { onSuccess: () => void, onCancel: () => void }) {
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [scanData, setScanData] = useState<any>(null);
    const [formData, setFormData] = useState({
        name: '',
        url: '',
        mode: 'economic', // economic | premium
        modules: {
            atendimento: true,
            marketing: false,
            financeiro: false,
            juridico: false
        },
        provider: {
            type: 'GROQ',
            model: 'llama-3.3-70b-versatile',
            apiKey: '',
            baseUrl: ''
        }
    });


    const [isPending, startTransition] = useTransition();

    const handleNext = () => setStep(prev => prev + 1);
    const handleBack = () => setStep(prev => prev - 1);

    const handleScan = async () => {
        setLoading(true);
        try {
            const result = await processAgencyDiscovery(formData.name, formData.url);
            setScanData(result);
            setStep(2);
        } catch (error) {
            alert("Erro ao escanear site.");
        } finally {
            setLoading(false);
        }
    };

    const handleFinish = async () => {
        startTransition(async () => {
            try {
                // Prepara os módulos ativos
                const activeModules = Object.entries(formData.modules)
                    .filter(([_, active]) => active)
                    .map(([name]) => name);

                const slug = formData.name.toLowerCase().replace(/[^a-z0-9]/g, '-');
                
                await createAgencyWithAdmin({
                    name: formData.name,
                    slug: slug,
                    adminName: 'Admin ' + formData.name,
                    adminEmail: `admin@${slug}.com`, // Email temporário/base
                    adminPassword: 'LiaclawPro2026!', // Senha padrão inicial
                    initEliteSystem: true,
                    mode: formData.mode as 'economic' | 'premium',
                    activeModules: activeModules,
                    initialContext: scanData?.description,
                    basePrompt: scanData?.suggestedPrompt,
                    customProvider: formData.mode === 'custom' ? formData.provider : undefined
                });


                onSuccess();
            } catch (error: any) {
                alert("Erro ao criar agência: " + error.message);
            }
        });
    };

    return (
        <div className="w-full max-w-3xl mx-auto bg-[#0b0c10] border border-white/10 rounded-[3rem] p-10 shadow-2xl overflow-hidden relative">
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/5 blur-[100px] pointer-events-none" />
            
            {/* Progress Bar */}
            <div className="flex gap-2 mb-12">
                {[1, 2, 3].map(i => (
                    <div key={i} className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${step >= i ? 'bg-blue-600 shadow-[0_0_10px_rgba(37,99,235,0.5)]' : 'bg-white/5'}`} />
                ))}
            </div>

            <AnimatePresence mode="wait">
                {step === 1 && (
                    <motion.div 
                        key="step1"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-8"
                    >
                        <div className="space-y-2">
                            <h2 className="text-4xl font-black tracking-tighter italic uppercase text-white">
                                Identidade <span className="gradient-text">Digital</span>
                            </h2>
                            <p className="text-muted-foreground font-medium">Insira os dados básicos para o scan de inteligência.</p>
                        </div>

                        <div className="grid gap-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Nome da Marca</label>
                                <input 
                                    value={formData.name}
                                    onChange={e => setFormData({...formData, name: e.target.value})}
                                    className="w-full bg-black/40 border-2 border-white/5 rounded-2xl px-6 py-4 text-white focus:border-blue-500/50 outline-none transition-all font-bold"
                                    placeholder="Ex: LIA Marketing Pro"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Instagram ou Website</label>
                                <div className="relative">
                                    <Globe className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                                    <input 
                                        value={formData.url}
                                        onChange={e => setFormData({...formData, url: e.target.value})}
                                        className="w-full bg-black/40 border-2 border-white/5 rounded-2xl pl-14 pr-6 py-4 text-white focus:border-blue-500/50 outline-none transition-all font-bold"
                                        placeholder="https://suaempresa.com.br"
                                    />
                                </div>
                            </div>
                        </div>

                        <button 
                            onClick={handleScan}
                            disabled={!formData.name || !formData.url || loading}
                            className="w-full py-5 rounded-3xl bg-blue-600 hover:bg-blue-500 text-white font-black text-lg transition-all shadow-xl shadow-blue-600/20 flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50"
                        >
                            {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Search className="w-6 h-6" />}
                            Iniciar Scan de Inteligência
                        </button>
                    </motion.div>
                )}

                {step === 2 && (
                    <motion.div 
                        key="step2"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-8"
                    >
                        <div className="space-y-2">
                            <h2 className="text-4xl font-black tracking-tighter italic uppercase text-white">
                                Modo de <span className="gradient-text">Carga</span>
                            </h2>
                            <p className="text-muted-foreground font-medium">Defina o peso operacional e custo da agência.</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div 
                                onClick={() => setFormData({...formData, mode: 'economic'})}
                                className={`p-8 rounded-[2.5rem] border-2 cursor-pointer transition-all relative overflow-hidden group ${formData.mode === 'economic' ? 'bg-blue-600/10 border-blue-600 shadow-2xl' : 'bg-white/5 border-white/5 hover:border-white/10'}`}
                            >
                                <div className="flex justify-between items-start mb-6">
                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border transition-all ${formData.mode === 'economic' ? 'bg-blue-600 text-white border-blue-500' : 'bg-black/40 text-muted-foreground border-white/5'}`}>
                                        <Zap className="w-7 h-7" />
                                    </div>
                                    {formData.mode === 'economic' && <Check className="text-blue-500 w-6 h-6" />}
                                </div>
                                <h3 className="text-xl font-bold text-white mb-2">Modo Econômico</h3>
                                <p className="text-xs text-muted-foreground leading-relaxed">Foco em texto (Classificação, Atendimento). Utiliza Ollama/DeepSeek. <strong>Custo mensal quase zero.</strong></p>
                                <div className="mt-4 flex gap-1">
                                    <div className="w-2 h-1 bg-blue-500 rounded-full" />
                                    <div className="w-2 h-1 bg-white/10 rounded-full" />
                                    <div className="w-2 h-1 bg-white/10 rounded-full" />
                                </div>
                            </div>

                            <div 
                                onClick={() => setFormData({...formData, mode: 'premium'})}
                                className={`p-8 rounded-[2.5rem] border-2 cursor-pointer transition-all relative overflow-hidden group ${formData.mode === 'premium' ? 'bg-purple-600/10 border-purple-600 shadow-2xl' : 'bg-white/5 border-white/5 hover:border-white/10'}`}
                            >
                                <div className="flex justify-between items-start mb-6">
                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border transition-all ${formData.mode === 'premium' ? 'bg-purple-600 text-white border-purple-500' : 'bg-black/40 text-muted-foreground border-white/5'}`}>
                                        <TrendingUp className="w-7 h-7" />
                                    </div>
                                    {formData.mode === 'premium' && <Check className="text-purple-500 w-6 h-6" />}
                                </div>
                                <h3 className="text-xl font-bold text-white mb-2">Modo Premium</h3>
                                <p className="text-xs text-muted-foreground leading-relaxed">Geração de Vídeo (Runway), Imagem (Flux) e Orquestração Swarm total. <strong>Máxima conversão.</strong></p>
                                <div className="mt-4 flex gap-1">
                                    <div className="w-2 h-1 bg-purple-500 rounded-full" />
                                    <div className="w-2 h-1 bg-purple-500 rounded-full" />
                                    <div className="w-2 h-1 bg-purple-500 rounded-full" />
                                </div>
                            </div>

                            <div 
                                onClick={() => setFormData({...formData, mode: 'custom'})}
                                className={`p-8 rounded-[2.5rem] border-2 cursor-pointer transition-all relative overflow-hidden group ${formData.mode === 'custom' ? 'bg-emerald-600/10 border-emerald-600 shadow-2xl' : 'bg-white/5 border-white/5 hover:border-white/10'}`}
                            >
                                <div className="flex justify-between items-start mb-6">
                                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center border transition-all ${formData.mode === 'custom' ? 'bg-emerald-600 text-white border-emerald-500' : 'bg-black/40 text-muted-foreground border-white/5'}`}>
                                        <Cpu className="w-7 h-7" />
                                    </div>
                                    {formData.mode === 'custom' && <Check className="text-emerald-500 w-6 h-6" />}
                                </div>
                                <h3 className="text-xl font-bold text-white mb-2">LLM Customizada</h3>
                                <p className="text-xs text-muted-foreground leading-relaxed">Conecte seu próprio servidor ou API (OAI, Claude, etc). <strong>Controle total.</strong></p>
                                <div className="mt-4 flex gap-1">
                                    <div className="w-2 h-1 bg-emerald-500 rounded-full" />
                                    <div className="w-2 h-1 bg-emerald-500 rounded-full" />
                                    <div className="w-2 h-1 bg-emerald-500 rounded-full" />
                                </div>
                            </div>
                        </div>

                        {formData.mode === 'custom' && (
                            <motion.div 
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                className="grid gap-4 p-6 bg-white/5 rounded-3xl border border-white/10"
                            >
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                        <label className="text-[9px] uppercase font-bold text-muted-foreground ml-1">Tipo de Provider</label>
                                        <select 
                                            value={formData.provider.type}
                                            onChange={e => setFormData({...formData, provider: {...formData.provider, type: e.target.value}})}
                                            className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white text-xs font-bold outline-none"
                                        >
                                            <option value="GROQ">Groq</option>
                                            <option value="OPENAI">OpenAI</option>
                                            <option value="CLAUDE">Anthropic</option>
                                            <option value="OLLAMA">Ollama (Local)</option>
                                        </select>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[9px] uppercase font-bold text-muted-foreground ml-1">Modelo</label>
                                        <input 
                                            value={formData.provider.model}
                                            onChange={e => setFormData({...formData, provider: {...formData.provider, model: e.target.value}})}
                                            className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white text-xs font-bold outline-none"
                                            placeholder="gpt-4o / llama3..."
                                        />
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[9px] uppercase font-bold text-muted-foreground ml-1">API Key (Opcional)</label>
                                    <input 
                                        type="password"
                                        value={formData.provider.apiKey}
                                        onChange={e => setFormData({...formData, provider: {...formData.provider, apiKey: e.target.value}})}
                                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white text-xs font-bold outline-none"
                                        placeholder="sk-..."
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[9px] uppercase font-bold text-muted-foreground ml-1">Base URL / Site (Opcional)</label>
                                    <input 
                                        value={formData.provider.baseUrl}
                                        onChange={e => setFormData({...formData, provider: {...formData.provider, baseUrl: e.target.value}})}
                                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white text-xs font-bold outline-none"
                                        placeholder="http://localhost:11434/v1"
                                    />
                                </div>
                            </motion.div>
                        )}


                        <div className="flex gap-4">
                            <button onClick={handleBack} className="flex-1 py-5 rounded-3xl bg-white/5 hover:bg-white/10 text-white font-black text-lg transition-all border border-white/5">Voltar</button>
                            <button onClick={handleNext} className="flex-2 py-5 rounded-3xl bg-blue-600 hover:bg-blue-500 text-white font-black text-lg transition-all shadow-xl shadow-blue-600/20 flex items-center justify-center gap-3">
                                Próximo Passo <ArrowRight className="w-6 h-6" />
                            </button>
                        </div>
                    </motion.div>
                )}

                {step === 3 && (
                    <motion.div 
                        key="step3"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="space-y-8"
                    >
                        <div className="space-y-2">
                            <h2 className="text-4xl font-black tracking-tighter italic uppercase text-white">
                                Ativar <span className="gradient-text">Orquestradores</span>
                            </h2>
                            <p className="text-muted-foreground font-medium">Selecione quais braços da agência estarão ativos.</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {[
                                { id: 'atendimento', label: 'Atendimento & Leads', icon: MessageSquare, desc: 'Atendente 24/7 e Qualificação', color: 'text-blue-400' },
                                { id: 'marketing', label: 'Marketing & Criativo', icon: Layout, desc: 'Copywriter e Ads Manager', color: 'text-orange-400' },
                                { id: 'financeiro', label: 'Financeiro & Billing', icon: DollarSign, desc: 'Cobrança e Fluxo de Caixa', color: 'text-emerald-400' },
                                { id: 'juridico', label: 'Jurídico & Compliance', icon: Shield, desc: 'LGPD e Gerador de Contratos', color: 'text-red-400' }
                            ].map(mod => (
                                <div 
                                    key={mod.id}
                                    onClick={() => setFormData({...formData, modules: {...formData.modules, [mod.id]: !formData.modules[mod.id as keyof typeof formData.modules]}})}
                                    className={`p-6 rounded-3xl border-2 cursor-pointer transition-all flex items-center gap-4 ${formData.modules[mod.id as keyof typeof formData.modules] ? 'bg-white/10 border-blue-500/50' : 'bg-black/20 border-white/5 opacity-50'}`}
                                >
                                    <div className={`w-12 h-12 rounded-2xl bg-black/40 flex items-center justify-center border border-white/5 ${mod.color}`}>
                                        <mod.icon className="w-6 h-6" />
                                    </div>
                                    <div className="flex-1">
                                        <h4 className="font-bold text-white text-sm">{mod.label}</h4>
                                        <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">{mod.desc}</p>
                                    </div>
                                    <div className={`w-6 h-6 rounded-lg flex items-center justify-center border ${formData.modules[mod.id as keyof typeof formData.modules] ? 'bg-blue-600 border-blue-500' : 'border-white/10'}`}>
                                        {formData.modules[mod.id as keyof typeof formData.modules] && <Check className="w-4 h-4 text-white" />}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="flex gap-4 pt-4">
                            <button onClick={handleBack} className="flex-1 py-5 rounded-3xl bg-white/5 hover:bg-white/10 text-white font-black text-lg transition-all border border-white/5">Voltar</button>
                            <button 
                                onClick={handleFinish} 
                                disabled={isPending}
                                className="flex-2 py-5 rounded-3xl bg-blue-600 hover:bg-blue-500 text-white font-black text-lg transition-all shadow-xl shadow-blue-600/20 flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50"
                            >
                                {isPending ? <Loader2 className="w-6 h-6 animate-spin" /> : <Check className="w-6 h-6" />}
                                Finalizar e Lançar Agência
                            </button>

                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
