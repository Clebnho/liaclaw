import { Plus, Zap } from 'lucide-react';
import { getChannels } from './actions';
import { getAgents } from '../agents/actions';
import ChannelList from './ChannelList';

export default async function ChannelsPage() {
    const [channels, agents] = await Promise.all([
        getChannels(),
        getAgents()
    ]);

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex justify-between items-end">
                <div>
                    <h2 className="text-4xl font-black tracking-tighter mb-2">
                        Canais de <span className="gradient-text">Comunicação</span>
                    </h2>
                    <p className="text-muted-foreground font-medium">Gerencie seus bots e chaves de integração em um só lugar.</p>
                </div>
            </div>

            <ChannelList initialChannels={channels} availableAgents={agents} />

            {/* Info Card */}
            <div className="bg-blue-600/5 border border-white/5 rounded-[3rem] p-10 flex items-center gap-8 relative overflow-hidden group">
                <div className="absolute inset-0 bg-linear-to-r from-blue-600/5 to-transparent pointer-events-none" />
                <div className="w-20 h-20 rounded-full bg-blue-600/10 flex items-center justify-center shrink-0 border border-blue-600/20 group-hover:scale-110 transition-transform duration-500">
                    <Zap className="text-blue-500 w-10 h-10 fill-blue-500/20" />
                </div>
                <div className="relative z-10">
                    <h4 className="text-xl font-bold text-white mb-2">Omnichannel Inteligente</h4>
                    <p className="text-sm text-muted-foreground leading-relaxed max-w-3xl">
                        O LIA CLAW orquestra as conversas simultaneamente entre todos os canais, mantendo o contexto, <b>memória RAM</b> e a personalidade do agente ativa onde quer que ele esteja operando.
                    </p>
                </div>
            </div>
        </div>
    );
}

