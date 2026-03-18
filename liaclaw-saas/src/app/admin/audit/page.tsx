import { getAuditLogs } from '@/app/actions';
import { Shield, Clock, User, Building2, Terminal, Info } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default async function AuditPage() {
    const logs = await getAuditLogs();

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex justify-between items-end">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight mb-2">
                        Logs de <span className="gradient-text">Auditoria</span>
                    </h2>
                    <p className="text-muted-foreground">
                        Histórico completo de ações críticas e uso de recursos do sistema.
                    </p>
                </div>
            </div>

            <div className="glass rounded-3xl overflow-hidden border border-white/5">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-white/5 border-b border-white/10 text-xs uppercase tracking-wider font-bold text-muted-foreground">
                            <th className="px-6 py-4">Evento / Ação</th>
                            <th className="px-6 py-4">Usuário / Agência</th>
                            <th className="px-6 py-4">Recurso</th>
                            <th className="px-6 py-4 text-right">Data/Hora</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {logs.map((log: any) => (
                            <tr key={log.id} className="hover:bg-white/2 transition-colors group">
                                <td className="px-6 py-5">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                                            log.action === 'AI_USAGE' ? 'bg-blue-500/20 text-blue-500' :
                                            log.action.includes('DELETE') ? 'bg-red-500/20 text-red-500' :
                                            'bg-emerald-500/20 text-emerald-500'
                                        }`}>
                                            <Terminal className="w-4 h-4" />
                                        </div>
                                        <div>
                                            <div className="font-semibold text-white/90">{log.action}</div>
                                            <div className="text-xs text-muted-foreground">ID: {log.id.slice(0, 8)}...</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-5">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2 text-sm">
                                            <User className="w-3 h-3 text-muted-foreground" />
                                            {log.user?.name || 'Sistema'}
                                        </div>
                                        <div className="flex items-center gap-2 text-xs text-muted-foreground italic">
                                            <Building2 className="w-3 h-3" />
                                            {log.agency?.name || 'Master'}
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-5">
                                    <div className="flex flex-col gap-1">
                                        <span className="text-sm font-medium">{log.resource}</span>
                                        {log.details && log.details.intent && (
                                            <span className="text-[10px] bg-white/5 px-2 py-0.5 rounded w-fit text-blue-400 border border-blue-500/20">
                                                INTENT: {log.details.intent}
                                            </span>
                                        )}
                                    </div>
                                </td>
                                <td className="px-6 py-5 text-right">
                                    <div className="flex flex-col items-end">
                                        <div className="text-sm text-white/80">
                                            {formatDistanceToNow(new Date(log.timestamp), { addSuffix: true, locale: ptBR })}
                                        </div>
                                        <div className="text-[10px] text-muted-foreground">
                                            {new Date(log.timestamp).toLocaleTimeString()}
                                        </div>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {logs.length === 0 && (
                    <div className="p-20 text-center text-muted-foreground">
                        Nenhum registro de auditoria encontrado.
                    </div>
                )}
            </div>
        </div>
    );
}
