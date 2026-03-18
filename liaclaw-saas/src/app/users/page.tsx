import { Users, ShieldCheck, Mail, Calendar, UserCheck } from 'lucide-react'
import { getAgencyUsers } from './actions'

export default async function UsersPage() {
    const users = await getAgencyUsers()

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex justify-between items-end">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight mb-2">Equipe da Agência</h2>
                    <p className="text-muted-foreground">Gerencie os membros e níveis de acesso da sua organização.</p>
                </div>
                <button className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-xl font-semibold transition-all shadow-lg shadow-purple-600/20 active:scale-95">
                    <UserCheck className="w-5 h-5" />
                    Convidar Membro
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {users.map((user) => (
                    <div key={user.id} className="glass-card rounded-3xl p-6 group relative overflow-hidden">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 flex items-center justify-center">
                                <Users className="w-6 h-6 text-purple-500" />
                            </div>
                            <div>
                                <h3 className="font-bold text-lg">{user.name || 'Usuário sem nome'}</h3>
                                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                    <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                                    {user.role}
                                </div>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <div className="flex items-center gap-3 text-sm text-muted-foreground">
                                <Mail className="w-4 h-4" />
                                <span className="truncate">{user.email}</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm text-muted-foreground">
                                <Calendar className="w-4 h-4" />
                                <span>Desde {new Date(user.createdAt).toLocaleDateString()}</span>
                            </div>
                        </div>

                        <div className="mt-6 pt-6 border-t border-white/5 flex justify-end">
                            <button className="text-xs font-bold uppercase tracking-widest text-blue-400 hover:text-blue-300 transition-colors">
                                Gerenciar Acesso
                            </button>
                        </div>
                        
                        {/* Hover Effect Decor */}
                        <div className="absolute -bottom-4 -right-4 w-20 h-20 bg-purple-500/5 rounded-full blur-2xl group-hover:bg-purple-500/10 transition-all duration-500" />
                    </div>
                ))}

                {users.length === 0 && (
                    <div className="col-span-full py-20 text-center glass-card rounded-4xl border-2 border-dashed border-white/5">
                        <Users className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-20" />
                        <p className="text-muted-foreground">Nenhum membro encontrado na equipe.</p>
                    </div>
                )}
            </div>
        </div>
    )
}
