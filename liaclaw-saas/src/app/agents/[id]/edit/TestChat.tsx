'use client'

import { useState, useRef, useEffect } from 'react'
import { Send, Bot, User, Loader2, Sparkles, MessageSquare } from 'lucide-react'
import { createChatTask, getTaskStatus } from '../../actions'

interface Message {
    role: 'user' | 'assistant'
    content: string
}

export default function TestChat({ agentId }: { agentId: string }) {
    const [messages, setMessages] = useState<Message[]>([])
    const [input, setInput] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const scrollRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight
        }
    }, [messages])

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!input.trim() || isLoading) return

        const userMessage = input.trim()
        setMessages(prev => [...prev, { role: 'user', content: userMessage }])
        setInput('')
        setIsLoading(true)

        try {
            // 1. Create the task in Supabase/Postgres
            const task = await createChatTask(agentId, userMessage)

            // 2. Poll for completion (Realtime simple fallback)
            pollTask(task.id)
        } catch (error) {
            console.error('Error sending message:', error)
            setMessages(prev => [...prev, { role: 'assistant', content: '❌ Erro ao enviar mensagem para o agente.' }])
            setIsLoading(false)
        }
    }

    const pollTask = async (taskId: string) => {
        const interval = setInterval(async () => {
            const task = await getTaskStatus(taskId)

            if (task?.status === 'COMPLETED') {
                clearInterval(interval)
                const response = (task.result as any)?.response || 'Sem resposta.'
                setMessages(prev => [...prev, { role: 'assistant', content: response }])
                setIsLoading(false)
            } else if (task?.status === 'FAILED') {
                clearInterval(interval)
                setMessages(prev => [...prev, { role: 'assistant', content: `❌ Erro: ${task.error || 'Falha na execução.'}` }])
                setIsLoading(false)
            }
        }, 1000)

        // Timeout after 60s
        setTimeout(() => {
            clearInterval(interval)
            if (isLoading) {
                setMessages(prev => [...prev, { role: 'assistant', content: '🕒 Tempo de resposta excedido.' }])
                setIsLoading(false)
            }
        }, 60000)
    }

    return (
        <div className="glass-card rounded-3xl flex flex-col h-[600px] border border-blue-500/10 overflow-hidden relative">
            <div className="p-6 border-b border-white/5 flex items-center justify-between bg-blue-500/5">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                        <MessageSquare className="text-white w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="font-bold">Chat de Teste</h3>
                        <p className="text-[10px] text-blue-500 font-bold uppercase tracking-widest flex items-center gap-1">
                            <Sparkles className="w-3 h-3" /> Labs Mode
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-tighter">Conectado ao Motor Local</span>
                </div>
            </div>

            {/* Messages */}
            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin scrollbar-thumb-white/10"
            >
                {messages.length === 0 && (
                    <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-30">
                        <Bot className="w-16 h-16" />
                        <p className="text-sm max-w-[200px]">Envie uma mensagem para testar a personalidade do agente.</p>
                    </div>
                )}

                {messages.map((msg, idx) => (
                    <div
                        key={idx}
                        className={`flex items-start gap-4 animate-in fade-in slide-in-from-bottom-2 duration-300 ${msg.role === 'user' ? 'flex-row-reverse' : ''
                            }`}
                    >
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-lg ${msg.role === 'assistant' ? 'bg-blue-600 text-white shadow-blue-600/20' : 'bg-white/10 text-white'
                            }`}>
                            {msg.role === 'assistant' ? <Bot className="w-6 h-6" /> : <User className="w-6 h-6" />}
                        </div>
                        <div className={`max-w-[80%] rounded-2xl px-5 py-4 text-sm leading-relaxed ${msg.role === 'assistant'
                            ? 'bg-white/5 border border-white/5 text-foreground'
                            : 'bg-blue-600 text-white'
                            }`}>
                            {msg.content}
                        </div>
                    </div>
                ))}

                {isLoading && (
                    <div className="flex items-start gap-4 animate-pulse">
                        <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-600/20">
                            <Bot className="text-white w-6 h-6" />
                        </div>
                        <div className="bg-white/5 border border-white/5 rounded-2xl px-6 py-4 flex items-center gap-3">
                            <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                            <span className="text-xs text-muted-foreground">Agente pensando...</span>
                        </div>
                    </div>
                )}
            </div>

            {/* Input */}
            <form onSubmit={handleSend} className="p-6 bg-black/20 border-t border-white/5">
                <div className="relative">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Mande um oi para o agente..."
                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 pr-16 text-sm focus:ring-2 focus:ring-blue-500/50 outline-none transition-all placeholder:text-muted-foreground/30"
                    />
                    <button
                        type="submit"
                        disabled={!input.trim() || isLoading}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-3 bg-blue-600 hover:bg-blue-700 rounded-xl text-white transition-all disabled:opacity-30 disabled:hover:bg-blue-600 active:scale-95"
                    >
                        <Send className="w-5 h-5" />
                    </button>
                </div>
            </form>
        </div>
    )
}
