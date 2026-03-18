'use client';

import {
    Zap,
    Users,
    Puzzle,
    BarChart3,
    Bot,
    MessageSquare,
    Settings,
    Globe,
    Layers,
    Power,
    TrendingUp,
    Brain,
    Shield,
    BrainCircuit,
    Cpu,
    Image as ImageIcon,
    GitBranch
} from 'lucide-react';

import Link from 'next/link';
import { createClient } from '@/utils/supabase/client';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

const menuItems = [
    { name: 'Dashboard', icon: BarChart3, href: '/' },
    { name: 'Media Lab Pro', icon: ImageIcon, href: '/media' },
    { name: 'Fábrica de Agentes', icon: Bot, href: '/agents' },
    { name: 'Fluxos de Trabalho', icon: GitBranch, href: '/workflows' },

    { name: 'Integrações', icon: Zap, href: '/admin/resources' },
    { name: 'Manus AI', icon: Cpu, href: '/admin/manus' },
    { name: 'Conhecimento', icon: Brain, href: '/admin/knowledge' },
    { name: 'Canais', icon: Layers, href: '/channels' },
    { name: 'Simulador', icon: TrendingUp, href: '/admin/simulator' },
    { name: 'Gestão de Agências', icon: Globe, href: '/admin/agencies' },
    { name: 'Especialistas', icon: BrainCircuit, href: '/admin/specialists' },
    { name: 'Habilidades', icon: Puzzle, href: '/admin/skills' },
    { name: 'Equipe', icon: Users, href: '/users' },
    { name: 'Relatórios', icon: BarChart3, href: '/admin/analytics' },
    { name: 'Sincronização', icon: Globe, href: '/sync' },
    { name: 'Mensagens', icon: MessageSquare, href: '/messages' },
    { name: 'Auditoria', icon: Shield, href: '/admin/audit' },
    { name: 'Configurações', icon: Settings, href: '/settings' },
];

export default function Sidebar() {
    const supabase = createClient();
    const router = useRouter();
    const pathname = usePathname();
    const [user, setUser] = useState<any>(null);

    useEffect(() => {
        const getUser = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            setUser(user);
        };
        getUser();
    }, [supabase]);

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        router.push('/login');
        router.refresh();
    };

    return (
        <aside className="fixed left-0 top-0 h-screen w-64 glass border-r z-50 flex flex-col p-4">
            <div className="flex items-center gap-3 px-3 py-6 mb-8">
                <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
                    <Bot className="text-white w-6 h-6" />
                </div>
                <h1 className="text-xl font-bold tracking-tight">
                    LIA <span className="text-blue-500">CLAW</span>
                </h1>
            </div>

            <nav className="flex-1 space-y-1 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-white/5">
                {menuItems.map((item) => {
                    const isActive = pathname === item.href || (item.href !== '/' && pathname?.startsWith(item.href));
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all group ${
                                isActive 
                                    ? 'sidebar-item-active' 
                                    : 'text-muted-foreground hover:text-white hover:bg-white/5'
                            }`}
                        >
                            <item.icon className={`w-5 h-5 transition-colors ${isActive ? 'text-blue-400' : 'group-hover:text-blue-500'}`} />
                            <span className="font-bold text-sm tracking-tight">{item.name}</span>
                        </Link>
                    )
                })}
            </nav>

            <div className="mt-auto pt-4 border-t border-white/5 space-y-4">
                {user && (
                    <div className="px-4 py-3 rounded-2xl bg-white/5 border border-white/5 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center text-[10px] font-black text-blue-400 border border-blue-500/20">
                            {user.email?.substring(0, 2).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-[10px] font-black text-white truncate">{user.email}</p>
                            <p className="text-[8px] font-bold text-blue-400 uppercase tracking-widest">{user.user_metadata?.role || 'User'}</p>
                        </div>
                    </div>
                )}
                <button
                    onClick={handleSignOut}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-500/10 w-full transition-all group"
                >
                    <Power className="w-5 h-5 group-hover:scale-110 transition-transform" />
                    <span className="font-bold text-sm tracking-tight">Sair do Sistema</span>
                </button>
            </div>
        </aside>
    );
}
