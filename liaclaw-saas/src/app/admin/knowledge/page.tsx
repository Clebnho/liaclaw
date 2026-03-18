import { getKnowledgeBase } from '@/app/actions';
import { Brain, Calendar, Tag, Search } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default async function KnowledgePage() {
    const memories = await getKnowledgeBase();

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex justify-between items-end">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight mb-2">
                        Base de <span className="gradient-text">Conhecimento</span>
                    </h2>
                    <p className="text-muted-foreground">
                        Insights e aprendizados estratégicos acumulados automaticamente pela IA.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-6">
                {memories.length === 0 ? (
                    <div className="glass p-12 rounded-3xl border-dashed border-2 flex flex-col items-center justify-center text-center">
                        <Brain className="w-16 h-16 text-muted-foreground/20 mb-4" />
                        <h3 className="text-xl font-semibold mb-2">Nenhum aprendizado ainda</h3>
                        <p className="text-muted-foreground max-w-md">
                            A IA começará a povoar esta base assim que você iniciar campanhas e interações estratégicas.
                        </p>
                    </div>
                ) : (
                    memories.map((memory: any) => (
                        <div key={memory.id} className="glass p-6 rounded-2xl hover:bg-white/5 transition-all group">
                            <div className="flex items-start gap-4">
                                <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center shrink-0">
                                    <Tag className="w-6 h-6 text-amber-500" />
                                </div>
                                <div className="flex-1 space-y-3">
                                    <div className="flex justify-between items-center">
                                        <div className="flex items-center gap-2 text-sm font-medium text-amber-500 bg-amber-500/10 px-3 py-1 rounded-full">
                                            <Brain className="w-3 h-3" />
                                            Aprendizado Automático
                                        </div>
                                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                            <Calendar className="w-3 h-3" />
                                            {formatDistanceToNow(new Date(memory.createdAt), { addSuffix: true, locale: ptBR })}
                                        </div>
                                    </div>
                                    <p className="text-lg leading-relaxed text-white/90">
                                        {memory.content}
                                    </p>
                                    {memory.metadata && (
                                        <div className="flex gap-2 flex-wrap pt-2">
                                            {Object.entries(memory.metadata).map(([key, value]: [string, any]) => (
                                                <span key={key} className="text-[10px] uppercase tracking-wider font-bold bg-white/5 px-2 py-1 rounded border border-white/10 text-muted-foreground">
                                                    {key}: {String(value)}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
