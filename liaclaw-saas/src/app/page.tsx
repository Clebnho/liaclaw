import {
  Globe,
  Bot,
  MessageCircle,
  Activity,
  Plus,
  ArrowUpRight,
  TrendingUp,
  Layers,
  ShieldCheck,
  CheckCircle2,
  Zap,
  Brain,
  Rocket,
  Shield,
  Search,
  Sparkles
} from 'lucide-react';

import { getDashboardStats } from './actions';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default async function Home() {
  const data = await getDashboardStats();
  if (!data) return null;

  const stats = data.isMaster ? [
    { label: 'Agências Conectadas', value: (data.agenciesCount ?? 0).toString(), icon: Globe, color: 'text-blue-400', bg: 'bg-blue-500/10', glow: 'shadow-blue-500/20' },
    { label: 'Agentes em Operação', value: (data.agentsCount ?? 0).toString(), icon: Bot, color: 'text-purple-400', bg: 'bg-purple-500/10', glow: 'shadow-purple-500/20' },
    { label: 'Nível de Acesso', value: 'Master Core', icon: ShieldCheck, color: 'text-emerald-400', bg: 'bg-emerald-500/10', glow: 'shadow-emerald-500/20' },
    { label: 'Uptime Global', value: data.uptime || '99.99%', icon: Activity, color: 'text-orange-400', bg: 'bg-orange-500/10', glow: 'shadow-orange-500/20' },
  ] : [
    { label: 'Agentes Ativos', value: (data.agentsCount ?? 0).toString(), icon: Bot, color: 'text-purple-400', bg: 'bg-purple-500/10', glow: 'shadow-purple-500/20' },
    { label: 'Processamento IA', value: ((data.totalTokens ?? 0) > 1000 ? `${((data.totalTokens ?? 0)/1000).toFixed(1)}k` : (data.totalTokens ?? 0).toString()), icon: Zap, color: 'text-blue-400', bg: 'bg-blue-500/10', glow: 'shadow-blue-500/20' },
    { label: 'Base de Conhecimento', value: (data.activeLearnings ?? 0).toString(), icon: Brain, color: 'text-orange-400', bg: 'bg-orange-500/10', glow: 'shadow-orange-500/20' },
    { label: 'Cota de Mensagens', value: `${data.usageCount}/${data.usageLimit}`, icon: Activity, color: 'text-emerald-400', bg: 'bg-emerald-500/10', glow: 'shadow-emerald-500/20' },
  ];

  const usagePercent = data.isMaster ? 65 : Math.round(((data.usageCount ?? 0) / (data.usageLimit ?? 1)) * 100);

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-1000 pb-20">
      {/* Background Decorative Glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
          <div className="absolute top-[20%] right-[10%] w-[500px] h-[500px] bg-blue-600/5 rounded-full blur-[120px] animate-pulse" />
          <div className="absolute bottom-[10%] left-[5%] w-[400px] h-[400px] bg-purple-600/5 rounded-full blur-[100px] animate-pulse italic" style={{ animationDelay: '2s' }} />
      </div>

      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="space-y-2">
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 w-fit">
                <Sparkles className="w-3 h-3 text-blue-400" />
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-400">System Live v3.0</span>
            </div>
          <h2 className="text-5xl font-black tracking-tighter">
            Dashboard <span className="gradient-text">{data.isMaster ? 'Master' : 'Empresarial'}</span>
          </h2>
          <p className="text-muted-foreground font-medium text-lg max-w-2xl">
            {data.isMaster 
              ? 'Controle central do ecossistema LIA CLAW. Monitore agências, agentes e logs em tempo real.' 
              : 'Gerencie a inteligência artificial da sua empresa de forma centralizada e eficiente.'}
          </p>
        </div>
        
        <div className="flex gap-4 w-full md:w-auto">
             <div className="hidden lg:flex items-center gap-4 bg-white/5 border border-white/5 rounded-2xl px-6 py-3 backdrop-blur-md">
                <div className="text-right">
                    <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Status do Servidor</p>
                    <div className="text-xs font-bold text-emerald-400 flex items-center justify-end gap-1.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        OPERACIONAL
                    </div>
                </div>
            </div>
            {data.isMaster && (
                <button className="flex-1 md:flex-none flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-500 text-white px-8 py-4 rounded-2xl font-black transition-all shadow-xl shadow-blue-600/25 active:scale-95 group">
                  <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform duration-300" />
                  Nova Agência
                </button>
            )}
        </div>
      </div>

      {/* Stats Grid - High Impact */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <div 
            key={stat.label} 
            className="glass-card p-8 rounded-[2.5rem] relative overflow-hidden group hover:bg-white/5"
            style={{ animationDelay: `${idx * 100}ms` }}
          >
            {/* Inner Glow */}
            <div className={`absolute top-0 right-0 w-32 h-32 bg-linear-to-bl from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity`} />
            
            <div className={`w-14 h-14 ${stat.bg} rounded-2xl flex items-center justify-center mb-6 transition-all group-hover:scale-110 group-hover:rotate-3 shadow-lg ${stat.glow}`}>
              <stat.icon className={`${stat.color} w-7 h-7`} />
            </div>
            <div className="space-y-1">
              <h3 className="text-4xl font-black tracking-tighter">{stat.value}</h3>
            </div>

            {/* Progress line indicator (subtle) */}
            <div className="absolute bottom-0 left-0 h-1 bg-linear-to-r from-transparent via-white/10 to-transparent w-full" />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content Area - Activity Logs */}
        <div className="lg:col-span-2 glass-card rounded-[3rem] p-10 relative overflow-hidden">
           <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 blur-[100px] pointer-events-none" />
           
          <div className="flex justify-between items-center mb-10 relative z-10">
            <div>
                <h3 className="text-2xl font-black tracking-tight">Atividade do Sistema</h3>
                <p className="text-sm text-muted-foreground">Monitoramento de tarefas e logs em tempo real.</p>
            </div>
            <button className="bg-white/5 hover:bg-white/10 border border-white/10 px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2 group">
              Audit Logs <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </button>
          </div>

          <div className="space-y-4 relative z-10">
            {data.recentActivity.map((log: any, idx: number) => (
              <div 
                key={log.id} 
                className="flex items-center gap-6 p-4 rounded-[1.8rem] bg-white/2 border border-white/3 hover:bg-white/5 hover:border-white/8 transition-all group cursor-pointer"
              >
                <div className={`w-12 h-12 rounded-2xl ${log.action === 'AI_USAGE' ? 'bg-purple-500/10 text-purple-400' : 'bg-blue-500/10 text-blue-400'} flex items-center justify-center border border-white/5 group-hover:scale-105 transition-transform`}>
                  {log.action === 'AI_USAGE' ? <Zap className="w-6 h-6" /> : <Activity className="w-6 h-6" />}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start mb-1">
                      <p className="text-sm font-bold truncate">
                        <span className="text-blue-400 font-black mr-2 uppercase tracking-tighter">{log.user}</span> 
                        <span className="text-white/70">
                          {log.action === 'AI_USAGE' 
                            ? `Executou processamento inteligente` 
                            : log.action.replace(/_/g, ' ')}
                        </span>
                      </p>
                      <span className="text-[10px] font-bold text-muted-foreground whitespace-nowrap bg-black/40 px-3 py-1 rounded-full border border-white/5">
                        {formatDistanceToNow(new Date(log.timestamp), { addSuffix: true, locale: ptBR })}
                      </span>
                  </div>
                  
                  <div className="flex items-center gap-3">
                      {data.isMaster && log.agency && (
                          <span className="text-[10px] font-black text-blue-500/50 uppercase tracking-widest flex items-center gap-1">
                              <Globe className="w-3 h-3" /> {log.agency}
                          </span>
                      )}
                      {log.details?.intent && (
                          <span className="text-[10px] font-black text-purple-400/50 uppercase tracking-widest flex items-center gap-1">
                              <Brain className="w-3 h-3" /> {log.details.intent}
                          </span>
                      )}
                      {log.details?.totalTokens && (
                        <span className="bg-purple-500/5 px-2.5 py-0.5 rounded-md text-[9px] font-black text-purple-400 border border-purple-500/10">
                          {log.details.totalTokens} TOKENS
                        </span>
                      )}
                  </div>
                </div>
                
                <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                </div>
              </div>
            ))}
            
            {data.recentActivity.length === 0 && (
                <div className="py-20 flex flex-col items-center justify-center text-muted-foreground border-2 border-dashed border-white/5 rounded-[2.5rem] bg-white/1">
                    <Search className="w-12 h-12 mb-4 opacity-10" />
                    <p className="font-bold tracking-tight">Nenhuma atividade detectada no radar.</p>
                </div>
            )}
          </div>
        </div>

        {/* Sidebar Panel - Operational Status */}
        <div className="space-y-8">
            <div className="glass-card rounded-[3rem] p-10 relative overflow-hidden bg-linear-to-br from-white/2 to-transparent">
              <div className="flex items-center gap-4 mb-8">
                  <div className="w-12 h-12 rounded-2xl bg-orange-500/10 flex items-center justify-center border border-orange-500/20">
                    <Rocket className="w-6 h-6 text-orange-400" />
                  </div>
                  <h3 className="text-xl font-black tracking-tight">Status Cloud</h3>
              </div>
              
              <div className="space-y-6">
                <div className="p-6 rounded-4xl bg-black/40 border border-white/5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="font-black text-xs uppercase tracking-widest">Supabase Engine</span>
                    </div>
                    <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20 uppercase tracking-widest">Ativo</span>
                  </div>
                  <p className="text-[10px] text-muted-foreground leading-relaxed font-medium">Sincronização em tempo real via PostgreSQL WAL.</p>
                </div>

                <div className="p-6 rounded-4xl bg-linear-to-br from-blue-600/10 to-purple-600/10 border border-white/10 space-y-5">
                  <div className="flex items-center gap-3">
                    <Plus className="w-5 h-5 text-blue-400" />
                    <span className="font-black text-xs uppercase tracking-[0.15em] text-white">Modo de Orquestração</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <button className="flex flex-col items-center justify-center p-4 rounded-2xl bg-blue-600 shadow-lg shadow-blue-600/20 border-t border-white/20 transition-all active:scale-95 group">
                      <Zap className="w-5 h-5 text-white mb-2" />
                      <span className="text-[10px] font-black tracking-widest text-white">EXPRESS</span>
                    </button>
                    <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-white/5 border border-white/5 opacity-40 cursor-not-allowed">
                      <Brain className="w-5 h-5 text-white/40 mb-2" />
                      <span className="text-[10px] font-black tracking-widest text-white/40 uppercase">Deep</span>
                    </div>
                  </div>
                </div>

                <div className="p-6 rounded-4xl bg-black/40 border border-white/5 space-y-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                        <Layers className="w-4 h-4 text-purple-400" />
                        <span className="font-black text-xs uppercase tracking-widest">Cota da Agência</span>
                    </div>
                    <span className="text-[10px] font-black text-white">{usagePercent}%</span>
                  </div>
                  <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden p-0.5 border border-white/5">
                    <div className={`h-full transition-all duration-1000 rounded-full ${usagePercent > 80 ? 'bg-linear-to-r from-orange-500 to-red-600 shadow-[0_0_10px_rgba(239,68,68,0.5)]' : 'bg-linear-to-r from-blue-500 to-indigo-600 shadow-[0_0_10px_rgba(59,130,246,0.5)]'}`} style={{ width: `${usagePercent}%` }} />
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Invite Card */}
            <div className="glass-card rounded-[2.5rem] p-8 bg-linear-to-br from-emerald-600/10 to-blue-600/5 border border-emerald-500/10 flex items-center justify-between group cursor-pointer hover:border-emerald-500/30 transition-all">
                <div className="space-y-1">
                    <h4 className="font-black text-white tracking-tight">Ajuda & Suporte</h4>
                    <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">Documentação Técnica</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <ArrowUpRight className="w-5 h-5 text-emerald-400" />
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}

import { ChevronRight } from 'lucide-react';
