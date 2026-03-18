import { prisma } from '@/lib/prisma'
import {
    Cpu,
    BrainCircuit,
    Zap,
    Plus,
    History,
    Sparkles,
    ShieldCheck,
    Bot
} from 'lucide-react';
import { getAuthenticatedUser } from '@/lib/auth-utils';
import { redirect } from 'next/navigation';
import Link from 'next/link';

export default async function SpecialistsPage() {
    const user = await getAuthenticatedUser()
    if (!user || !user.agencyId) {
        return redirect('/login')
    }

    // Busca agentes que foram criados dinamicamente (identificados pelo prefixo LIA ou papel específico)
    const specialists = await prisma.agent.findMany({
        where: {
            agencyId: user.agencyId,
            OR: [
                { name: { startsWith: 'LIA Especialista' } },
                { prompt: { contains: 'criado dinamicamente' } }
            ]
        },
        include: {
            aiProvider: true
        }
    })

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-700">
            <div className="flex justify-between items-end">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight mb-2">
                        Especialistas <span className="gradient-text">Dinâmicos</span>
                    </h2>
                    <p className="text-muted-foreground">Agentes instanciados automaticamente pela IA para tarefas de nicho.</p>
                </div>
                <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-xl border border-white/10 text-xs font-bold text-blue-400">
                    <Sparkles className="w-4 h-4" />
                    GERADOS VIA ORQUESTRAÇÃO
                </div>
            </div>

            {specialists.length === 0 ? (
                <div className="py-20 text-center glass-card rounded-4xl border-dashed border-white/10">
                    <History className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-10" />
                    <h3 className="text-xl font-bold mb-2">Nenhum especialista dinâmico ainda</h3>
                    <p className="text-muted-foreground max-w-md mx-auto">
                        Peça ao Orquestrador para "Criar um especialista para [Nicho]" e ele aparecerá aqui instantaneamente.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {specialists.map((agent) => (
                        <div key={agent.id} className="glass-card rounded-3xl p-8 relative overflow-hidden group border border-blue-500/20 shadow-lg shadow-blue-500/5">
                            <div className="flex justify-between items-start mb-6">
                                <div className="w-16 h-16 rounded-2xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                                    <BrainCircuit className="w-10 h-10 text-blue-500" />
                                </div>
                                <div className="bg-emerald-500/10 text-emerald-500 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-500/20">
                                    Ativo
                                </div>
                            </div>

                            <div className="space-y-6">
                                <div>
                                    <h3 className="text-2xl font-black tracking-tighter">{agent.name}</h3>
                                    <p className="text-blue-400 font-medium text-sm">{agent.role}</p>
                                </div>

                                <div className="p-4 bg-black/40 rounded-2xl border border-white/5 italic text-sm text-muted-foreground">
                                    "{agent.prompt.slice(0, 100)}..."
                                </div>

                                <div className="flex items-center justify-between pt-4 border-t border-white/5">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-white/5 rounded-lg">
                                            <Cpu className="w-4 h-4 text-muted-foreground" />
                                        </div>
                                        <div>
                                            <div className="text-[10px] uppercase text-muted-foreground font-bold">Motor</div>
                                            <div className="text-xs font-bold">{agent.aiProvider.model}</div>
                                        </div>
                                    </div>
                                    <Link 
                                        href={`/agents/${agent.id}/edit`}
                                        className="bg-white/5 hover:bg-white/10 px-4 py-2 rounded-xl text-xs font-bold transition-all border border-white/10"
                                    >
                                        Ajustar Especialidade
                                    </Link>
                                </div>
                            </div>

                            {/* Decorative Sparkle */}
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-40 transition-opacity">
                                <Sparkles className="w-12 h-12 text-blue-500" />
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}
