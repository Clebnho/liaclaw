import { prisma } from '@/lib/prisma'
import {
    Bot,
    Cpu,
    BrainCircuit,
    Zap,
    Plus,
    Settings2,
    Play,
    ShieldCheck,
    ChevronRight,
    ArrowRight,
    Layers,
    Wrench,
    Trophy,
    Activity,
    Globe,
    Share2,
    Sparkles,
    MousePointer2
} from 'lucide-react';
import { getAuthenticatedUser } from '@/lib/auth-utils';
import { redirect } from 'next/navigation';
import Link from 'next/link';

export default async function AgentsPage({
    searchParams,
}: {
    searchParams: Promise<{ agencyId?: string }>;
}) {
    const { agencyId: queryAgencyId } = await searchParams;
    const user = await getAuthenticatedUser();
    
    if (!user) {
        return redirect('/login');
    }

    const targetAgencyId = (user.role === 'MASTER_ADMIN' && queryAgencyId) ? queryAgencyId : user.agencyId;

    if (!targetAgencyId) {
        return redirect('/login');
    }

    const targetAgency = await prisma.agency.findUnique({
        where: { id: targetAgencyId },
        select: { name: true }
    });

    const agents = await prisma.agent.findMany({
        where: { agencyId: targetAgencyId },
        include: {
            aiProvider: true,
            skills: true,
            _count: {
                select: { subAgents: true }
            }
        },
        orderBy: { createdAt: 'asc' }
    })

    const hasMaster = agents.some(a => !a.parentAgentId && a.name.toLowerCase().includes('orquestrador'));
    const orchestrators = agents.filter(a => !a.parentAgentId && a.name.toLowerCase().includes('orquestrador'));
    const topLevelAgents = agents.filter(a => !a.parentAgentId && !a.name.toLowerCase().includes('orquestrador'));
    
    const getSubAgents = (parentId: string) => agents.filter(a => a.parentAgentId === parentId);

    return (
        <div className="space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-1000 pb-32 relative">
             {/* Background Decorative Elements */}
             <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
                <div className="absolute top-[30%] right-[10%] w-[500px] h-[500px] bg-blue-600/5 rounded-full blur-[120px] animate-pulse" />
                <div className="absolute bottom-[20%] left-[5%] w-[400px] h-[400px] bg-indigo-600/5 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '3s' }} />
            </div>

            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                <div className="space-y-2">
                    <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 w-fit">
                        <Sparkles className="w-3 h-3 text-indigo-400" />
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-400">Agent Network v3</span>
                    </div>
                    <h2 className="text-5xl font-black tracking-tighter">
                        Fábrica de <span className="gradient-text">Agentes</span>
                    </h2>
                    <p className="text-muted-foreground font-medium text-lg max-w-2xl">
                        Configure a inteligência distribuída da <span className="text-white font-bold">{targetAgency?.name}</span>.
                    </p>
                </div>

                <div className="flex gap-4">
                     <Link 
                        href={queryAgencyId ? `/agents/new?agencyId=${queryAgencyId}` : "/agents/new"} 
                        className="flex items-center gap-3 bg-blue-600 hover:bg-blue-500 text-white px-8 py-4 rounded-2xl font-black transition-all shadow-xl shadow-blue-600/25 active:scale-95 group"
                    >
                        <Plus className="w-5 h-5 group-hover:rotate-90 transition-all duration-300" />
                        Initialize Agent
                    </Link>
                </div>
            </div>

            {!hasMaster && (
                <div className="p-10 glass-card border-amber-500/20 bg-amber-500/5 rounded-[2.5rem] flex items-center justify-between relative overflow-hidden group">
                    <div className="absolute inset-0 bg-linear-to-r from-amber-500/5 to-transparent pointer-events-none" />
                    <div className="flex gap-8 items-center relative z-10">
                        <div className="w-20 h-20 rounded-3xl bg-amber-500/10 flex items-center justify-center border border-amber-500/20 shadow-xl shadow-amber-500/10 group-hover:scale-110 transition-transform">
                            <ShieldCheck className="w-10 h-10 text-amber-500" />
                        </div>
                        <div>
                            <h3 className="text-2xl font-black text-amber-200 uppercase tracking-tighter italic">Orquestrador Ausente</h3>
                            <p className="text-sm text-amber-200/60 max-w-lg mt-1 font-medium">
                                Esta célula de trabalho não possui umDiretor Master para coordenar o fluxo de tarefas.
                            </p>
                        </div>
                    </div>
                    <button className="bg-amber-500 hover:bg-amber-400 text-black px-8 py-4 rounded-2xl font-black uppercase text-xs tracking-widest transition-all shadow-xl relative z-10 active:scale-95">
                        Build Master Core
                    </button>
                </div>
            )}

            <div className="space-y-16">
                {/* 1. SEÇÃO DO ORQUESTRADOR E SEUS DESCENDENTES */}
                {orchestrators.map(master => (
                    <div key={master.id} className="space-y-8">
                        <div className="flex items-center gap-6">
                            <div className="flex items-center gap-3 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.2em] backdrop-blur-md">
                                <Trophy className="w-4 h-4" />
                                Master Director System
                            </div>
                            <div className="h-px bg-linear-to-r from-indigo-500/30 to-transparent flex-1" />
                        </div>

                        <AgentCard agent={master} isMaster />

                        {/* Hierarquia Visual de Sub-agentes */}
                        <div className="pl-12 lg:pl-20 space-y-10 relative">
                            {/* Connection Line */}
                            <div className="absolute left-6 lg:left-10 top-0 bottom-10 w-px bg-linear-to-b from-indigo-500/50 to-transparent" />
                            
                            {getSubAgents(master.id).map(mainAgent => (
                                <div key={mainAgent.id} className="space-y-10 group/line relative">
                                    {/* Connection Node */}
                                    <div className="absolute -left-6 lg:-left-10 top-1/2 w-6 lg:w-10 h-px bg-indigo-500/50 group-hover/line:bg-indigo-400 transition-colors" />
                                    
                                    <AgentCard agent={mainAgent} />
                                    
                                    {/* Nível Operacional (Sub-agentes dos Agentes Principais) */}
                                    {getSubAgents(mainAgent.id).length > 0 && (
                                        <div className="pl-12 lg:pl-20 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative">
                                            <div className="absolute left-6 lg:left-10 top-0 bottom-8 w-px bg-white/10" />
                                            {getSubAgents(mainAgent.id).map(sub => (
                                                <div key={sub.id} className="relative group/leaf">
                                                     <div className="absolute -left-6 lg:-left-10 top-1/2 w-6 lg:w-10 h-px bg-white/10 group-hover/leaf:bg-blue-400/50 transition-colors" />
                                                     <AgentCard agent={sub} compact />
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}

                            {getSubAgents(master.id).length === 0 && (
                                <div className="col-span-full py-16 border-2 border-dashed border-white/5 rounded-4xl flex flex-col items-center justify-center text-muted-foreground bg-white/5">
                                    <Share2 className="w-12 h-12 opacity-5 mb-4" />
                                    <p className="text-sm font-black uppercase tracking-widest opacity-40 italic">Waiting for Sub-Agent Linkage</p>
                                </div>
                            )}
                        </div>
                    </div>
                ))}

                {/* 2. SEÇÃO DE AGENTES TOP-LEVEL (Sem Pai e Não Orchestrator) */}
                {topLevelAgents.length > 0 && (
                    <div className="space-y-8">
                        <div className="flex items-center gap-6">
                            <div className="flex items-center gap-3 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.2em] backdrop-blur-md">
                                <Activity className="w-4 h-4" />
                                Independent Specialized Nodes
                            </div>
                            <div className="h-px bg-linear-to-r from-emerald-500/30 to-transparent flex-1" />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {topLevelAgents.map(agent => (
                                <div key={agent.id} className="space-y-6">
                                    <AgentCard agent={agent} />
                                    
                                    {/* Sub-agentes deste agente independente */}
                                    {getSubAgents(agent.id).length > 0 && (
                                        <div className="pl-8 space-y-4 relative">
                                            <div className="absolute left-4 top-0 bottom-6 w-px bg-white/5" />
                                            {getSubAgents(agent.id).map(sub => (
                                                <div key={sub.id} className="relative">
                                                     <div className="absolute -left-4 top-1/2 w-4 h-px bg-white/5" />
                                                     <AgentCard agent={sub} compact />
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

function AgentCard({ agent, isMaster = false, compact = false }: { agent: any, isMaster?: boolean, compact?: boolean }) {
    return (
        <div className={`glass-card rounded-[2.5rem] relative overflow-hidden group transition-all duration-500 transform-gpu hover:bg-white/5 ${
            isMaster ? 'p-10 border-indigo-500/20 bg-indigo-500/5 hover:border-indigo-500/40 shadow-2xl shadow-indigo-600/10' : 
            compact ? 'p-5 border-white/5 hover:border-blue-500/20 shadow-lg' : 'p-8 border-white/10 hover:border-blue-500/30 shadow-xl'
        } ${agent.isActive === false ? 'grayscale opacity-60' : ''}`}>
            {/* Action Feedback Glow */}
            <div className={`absolute -inset-2 opacity-0 group-hover:opacity-100 transition-opacity blur-2xl pointer-events-none -z-10 bg-linear-to-br ${isMaster ? 'from-indigo-600/10 to-transparent' : 'from-blue-600/10 to-transparent'}`} />
            
            <div className="flex justify-between items-start mb-6">
                <div className="flex items-center gap-5">
                    <div className={`rounded-3xl flex items-center justify-center transition-all duration-500 group-hover:scale-110 group-hover:rotate-3 shadow-lg ${
                        isMaster ? 'w-20 h-20 bg-indigo-600 text-white shadow-indigo-500/30' : 
                        compact ? 'w-12 h-12 bg-white/5 text-muted-foreground' : 'w-16 h-16 bg-blue-600 text-white shadow-blue-500/30'
                    }`}>
                        <Bot className={isMaster ? 'w-10 h-10' : compact ? 'w-6 h-6' : 'w-8 h-8'} />
                    </div>
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                             {isMaster && <span className="text-[8px] font-black text-indigo-400 uppercase tracking-widest bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">Active Director</span>}
                             {!isMaster && !compact && <span className="text-[8px] font-black text-blue-400 uppercase tracking-widest bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">Operational</span>}
                        </div>
                        <h3 className={`font-black tracking-tighter uppercase italic ${isMaster ? 'text-3xl' : compact ? 'text-lg' : 'text-2xl'}`}>
                            {agent.name}
                        </h3>
                        {/* Status indicators */}
                        {!compact && (
                             <div className="flex items-center gap-1.5 mt-2">
                                <div className={`w-1.5 h-1.5 rounded-full ${agent.isActive === false ? 'bg-red-500 shadow-[0_0_5px_#ef4444]' : 'bg-emerald-500 shadow-[0_0_5px_#10b981]'}`} />
                                <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest">
                                    {agent.isActive === false ? 'Deactivated' : (agent.role || 'Generalist Node')}
                                </p>
                             </div>
                        )}
                    </div>
                </div>
                
                <div className="flex gap-2">
                    <Link
                        href={`/agents/${agent.id}/edit`}
                        className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/5 transition-all text-muted-foreground hover:text-white hover:scale-105 active:scale-95"
                        title="Configuration Mode"
                    >
                        <Settings2 className="w-5 h-5" />
                    </Link>
                    {!compact && (
                        <button className="p-3 bg-white/5 hover:bg-blue-600 hover:text-white rounded-2xl border border-white/5 transition-all text-blue-400 hover:scale-105 active:scale-95 shadow-lg">
                            <Play className="w-5 h-5 fill-current" />
                        </button>
                    )}
                </div>
            </div>

            {!compact && (
                <div className="grid grid-cols-2 gap-4 mb-8">
                    <div className="bg-black/40 rounded-3xl p-4 border border-white/5 group-hover:border-white/10 transition-colors">
                        <div className="flex items-center gap-2 text-[9px] font-black text-muted-foreground mb-1.5 uppercase tracking-widest opacity-60">
                            <BrainCircuit className="w-3 h-3 text-indigo-400" /> Neural Hub
                        </div>
                        <p className="text-[11px] font-black text-white uppercase tracking-tighter">{agent.aiProvider.type}</p>
                    </div>
                    <div className="bg-black/40 rounded-3xl p-4 border border-white/5 group-hover:border-white/10 transition-colors">
                        <div className="flex items-center gap-2 text-[9px] font-black text-muted-foreground mb-1.5 uppercase tracking-widest opacity-60">
                            <Cpu className="w-3 h-3 text-blue-400" /> Base Logic
                        </div>
                        <p className="text-[11px] font-black text-white truncate uppercase tracking-tighter">{agent.aiProvider.model}</p>
                    </div>
                </div>
            )}

            {/* Resources Footer */}
            <div className={`mt-auto pt-6 border-t border-white/5 flex items-center justify-between ${compact ? 'mt-4' : ''}`}>
                 <div className="flex flex-wrap gap-2">
                    {agent.skills?.slice(0, compact ? 1 : 3).map((skill: any) => (
                        <span 
                            key={skill.id}
                            className={`px-3 py-1 bg-white/5 border border-white/5 rounded-full text-[9px] font-black uppercase tracking-widest text-muted-foreground group-hover:text-blue-300 group-hover:border-blue-500/20 transition-all ${compact ? 'text-[8px]' : ''}`}
                        >
                            {skill.name}
                        </span>
                    ))}
                    {agent.skills?.length > (compact ? 1 : 3) && (
                        <span className="text-[9px] font-black text-muted-foreground/30 px-2">+{agent.skills.length - (compact ? 1 : 3)}</span>
                    )}
                    {agent.skills?.length === 0 && (
                        <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground/20 italic">No Specialized Skills</span>
                    )}
                 </div>

                 {/* Child Count Badge */}
                 {!compact && agent._count.subAgents > 0 && (
                    <div className="flex items-center gap-2 px-4 py-1.5 bg-blue-600/10 rounded-full border border-blue-600/20">
                        <span className="text-[9px] font-black text-blue-400 tracking-tighter">{agent._count.subAgents} CLONES</span>
                        <ChevronRight className="w-3 h-3 text-blue-500" />
                    </div>
                 )}
            </div>

            {/* Visual Decorative Bar */}
            <div className={`absolute bottom-0 left-0 h-1 transition-all duration-700 w-0 group-hover:w-full ${isMaster ? 'bg-indigo-500 shadow-[0_0_15px_#6366f1]' : 'bg-blue-500 shadow-[0_0_15px_#3b82f6]'}`} />
        </div>
    )
}
