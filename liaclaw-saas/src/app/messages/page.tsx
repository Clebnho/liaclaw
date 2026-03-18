'use client'

import { MessageSquare, Zap } from 'lucide-react'

export default function MessagesPage() {
    return (
        <div className="h-[80vh] flex flex-col items-center justify-center text-center space-y-6 animate-in fade-in zoom-in duration-700">
            <div className="w-24 h-24 rounded-3xl bg-blue-600/10 flex items-center justify-center shadow-2xl shadow-blue-500/10 border border-blue-500/20">
                <MessageSquare className="w-12 h-12 text-blue-500" />
            </div>
            <div className="space-y-2">
                <h1 className="text-4xl font-black tracking-tight gradient-text">Central de Mensagens</h1>
                <p className="text-muted-foreground max-w-md mx-auto">
                    Acompanhe todas as conversas dos seus agentes em tempo real. Esta funcionalidade está sendo preparada para o próximo lançamento.
                </p>
            </div>
            <div className="flex gap-4">
               <span className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-xs font-bold text-blue-400">
                  Coming Soon
               </span>
               <span className="px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 text-xs font-bold text-blue-500">
                  V1.2
               </span>
            </div>
        </div>
    )
}
