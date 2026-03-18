'use client'

import { BarChart3, TrendingUp, Zap, Target, MousePointer2, PieChart } from 'lucide-react'

export default function AnalyticsPage() {
    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-1000">
            <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 w-fit">
                    <PieChart className="w-3 h-3 text-purple-400" />
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-purple-400">Insights Core v3.0</span>
                </div>
                <h2 className="text-5xl font-black tracking-tighter italic uppercase">
                    Neural <span className="gradient-text">Analytics</span>
                </h2>
                <p className="text-muted-foreground font-medium text-lg max-w-2xl">
                    Monitore a performance, conversões e o tráfego neural da sua fábrica de agentes.
                </p>
            </div>

            {/* Performance High Impact Chart Simulation */}
            <div className="glass-card p-10 rounded-[3rem] border-white/10 bg-linear-to-br from-white/2 to-transparent min-h-[400px] flex flex-col justify-center relative overflow-hidden">
                <div className="absolute top-0 right-0 p-10 flex gap-4">
                     <span className="text-[10px] font-black uppercase text-blue-400">Total Insights: 1.2M</span>
                     <span className="text-[10px] font-black uppercase text-emerald-400">+14% Growth</span>
                </div>
                <div className="flex items-end gap-2 h-40">
                    {[40, 70, 45, 90, 65, 80, 55, 95, 40, 60, 85, 50].map((h, i) => (
                        <div key={i} className="flex-1 bg-blue-600/20 rounded-t-lg relative group transition-all hover:bg-blue-600 hover:scale-105" style={{ height: `${h}%` }}>
                             <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-blue-600 px-2 py-1 rounded text-[8px] font-black">{h}%</div>
                        </div>
                    ))}
                </div>
                <div className="mt-8 pt-8 border-t border-white/5 grid grid-cols-4 gap-4">
                     <div>
                        <p className="text-[10px] font-black text-muted-foreground uppercase mb-1">Total Hits</p>
                        <p className="text-2xl font-black text-white italic">450.8k</p>
                     </div>
                     <div>
                        <p className="text-[10px] font-black text-muted-foreground uppercase mb-1">Conversion</p>
                        <p className="text-2xl font-black text-blue-400 italic">2.4%</p>
                     </div>
                     <div>
                        <p className="text-[10px] font-black text-muted-foreground uppercase mb-1">Response Time</p>
                        <p className="text-2xl font-black text-emerald-400 italic">1.2s</p>
                     </div>
                     <div>
                        <p className="text-[10px] font-black text-muted-foreground uppercase mb-1">Error Rate</p>
                        <p className="text-2xl font-black text-red-500 italic">0.02%</p>
                     </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pb-20">
                 <div className="glass-card p-8 rounded-[2.5rem] border-white/5">
                    <div className="flex items-center gap-3 mb-6 text-blue-500">
                        <Target className="w-6 h-6" />
                        <h4 className="text-xl font-black uppercase italic">Top Converting Agents</h4>
                    </div>
                    <div className="space-y-4">
                        {[1,2,3].map(i => (
                            <div key={i} className="flex justify-between items-center p-4 bg-black/40 rounded-2xl border border-white/5">
                                <span className="text-sm font-bold text-white">Agent Elite-0{i}</span>
                                <span className="text-sm font-black text-blue-400">92%</span>
                            </div>
                        ))}
                    </div>
                 </div>

                 <div className="glass-card p-8 rounded-[2.5rem] border-white/5">
                    <div className="flex items-center gap-3 mb-6 text-purple-500">
                        <MousePointer2 className="w-6 h-6" />
                        <h4 className="text-xl font-black uppercase italic">User Engagement Flow</h4>
                    </div>
                    <div className="space-y-4">
                         <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                             <div className="bg-purple-600 h-full w-[80%]" />
                         </div>
                         <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                             <div className="bg-purple-500 h-full w-[65%]" />
                         </div>
                         <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                             <div className="bg-purple-400 h-full w-[45%]" />
                         </div>
                    </div>
                 </div>
            </div>
        </div>
    )
}
