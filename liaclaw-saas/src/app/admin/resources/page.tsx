'use client'

import { Zap, Globe, Cpu, Database, Share2, ShieldCheck, Search, MessageSquare } from 'lucide-react'
import { motion } from 'framer-motion'

const integrations = [
    { name: 'OpenAI', icon: Globe, status: 'Online', color: 'text-emerald-400', desc: 'Conectado via API Master' },
    { name: 'Instagram API', icon: Share2, status: 'Offline', color: 'text-pink-400', desc: 'Aguardando Token de Acesso' },
    { name: 'Google Search', icon: Search, status: 'Online', color: 'text-blue-400', desc: 'Pesquisa Web Ativada' },
    { name: 'Vector Database', icon: Database, status: 'Online', color: 'text-purple-400', desc: 'Base de Conhecimento RAG' },
    { name: 'WhatsApp Meta', icon: MessageSquare, status: 'Offline', color: 'text-green-400', desc: 'Configurar Webhook' },
    { name: 'DeepSeek Core', icon: Cpu, status: 'Online', color: 'text-blue-500', desc: 'Raciocínio Avançado Ativado' },
]

export default function IntegrationsPage() {
    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-1000">
            <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 w-fit">
                    <Zap className="w-3 h-3 text-blue-400" />
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-400">API Gateway v3</span>
                </div>
                <h2 className="text-5xl font-black tracking-tighter italic uppercase">
                    API <span className="gradient-text">Integrations</span>
                </h2>
                <p className="text-muted-foreground font-medium text-lg max-w-2xl">
                    Gerencie o ecossistema de conexões e chaves secretas do LIA CLAW.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-6">
                {integrations.map((app, idx) => (
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        key={app.name} 
                        className="glass-card p-8 rounded-[2.5rem] relative overflow-hidden group hover:bg-white/5 border-white/10 transition-all hover:scale-[1.02]"
                    >
                         <div className="flex justify-between items-start mb-6">
                            <div className={`w-14 h-14 bg-black/40 rounded-2xl flex items-center justify-center border border-white/5 group-hover:scale-110 transition-transform ${app.color}`}>
                                <app.icon className="w-7 h-7" />
                            </div>
                            <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase ${app.status === 'Online' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                                <div className={`w-1.5 h-1.5 rounded-full ${app.status === 'Online' ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`} />
                                {app.status}
                            </div>
                         </div>
                         <h3 className="text-xl font-black text-white italic uppercase">{app.name}</h3>
                         <p className="text-xs text-muted-foreground mt-2">{app.desc}</p>
                         
                         <button className="mt-8 w-full py-3 bg-white/5 hover:bg-white/10 rounded-xl border border-white/5 text-[10px] font-black uppercase tracking-widest transition-all">
                            Configure Integration
                         </button>
                    </motion.div>
                ))}
            </div>

            {/* Bottom Decor */}
            <div className="p-10 rounded-[3rem] bg-indigo-600/5 border border-indigo-500/20 flex flex-col md:flex-row items-center gap-10">
                 <div className="w-20 h-20 rounded-3xl bg-indigo-600 flex items-center justify-center shadow-2xl shadow-indigo-600/20">
                     <ShieldCheck className="text-white w-10 h-10" />
                 </div>
                 <div>
                    <h4 className="text-2xl font-black text-white italic uppercase mb-2">Segurança de Dados Camada 7</h4>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                        Todas as chaves de API são criptografadas em repouso usando AES-256 e transmitidas via túneis isolados diretamente para os orquestradores.
                    </p>
                 </div>
            </div>
        </div>
    )
}
