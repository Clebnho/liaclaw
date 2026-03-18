'use client'

import { useRouter } from 'next/navigation'
import {
    BrainCircuit, Save, X, Bot, Sparkles, MessageSquareCode,
    MessageSquare, Settings2, Key, Zap, Lock, AlertTriangle, ShieldCheck, Box, Loader2,
    Layers, TrendingUp, Search, Database, Globe, Cpu, Wrench, Terminal, Layout, Share2,
    ChevronRight, ChevronDown, Activity, Code2, PenTool, TerminalSquare, Network,
    LayoutDashboard, BarChart3, Settings as SettingsIcon, Bell, LogOut
} from 'lucide-react'
import { updateAgent, updateAgentProvider, toggleAgentResource } from '../actions'
import TestChat from './TestChat'
import { useState, useTransition } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

interface AgentFormProps {
    agent: any
    providers: any[]
    otherAgents: any[]
}

const LLM_OPTIONS = [
    {
        type: 'GROQ',
        label: 'Groq',
        icon: '⚡',
        color: 'from-orange-500 to-yellow-500',
        borderColor: 'border-orange-500/40',
        bgColor: 'bg-orange-500/10',
        status: 'ACTIVE',
        models: ['llama-3.3-70b-versatile', 'llama3-70b-8192', 'mixtral-8x7b-32768', 'gemma2-9b-it'],
        description: 'Provider padrão — rápido e gratuito',
    },
    {
        type: 'OPENAI',
        label: 'OpenAI',
        icon: '🤖',
        color: 'from-green-500 to-emerald-500',
        borderColor: 'border-green-500/20',
        bgColor: 'bg-green-500/5',
        status: 'OFFLINE',
        models: ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo', 'gpt-3.5-turbo'],
        description: 'Configure sua chave API para ativar',
    },
    {
        type: 'CLAUDE',
        label: 'Anthropic (Claude)',
        icon: '🧠',
        color: 'from-purple-500 to-violet-500',
        borderColor: 'border-purple-500/20',
        bgColor: 'bg-purple-500/5',
        status: 'OFFLINE',
        models: ['claude-3-5-sonnet-20241022', 'claude-3-haiku-20240307', 'claude-3-opus-20240229'],
        description: 'Configure sua chave API para ativar',
    },
]

export default function AgentForm({ agent, providers, otherAgents }: AgentFormProps) {
    const router = useRouter()
    const [isPending, startTransition] = useTransition()
    const [loading, setLoading] = useState(false)
    const [activeTab, setActiveTab] = useState<'config' | 'test' | 'llm' | 'capabilities'>('config')

    const currentProvider = providers.find(p => p.id === agent.aiProviderId)
    const [selectedLLM, setSelectedLLM] = useState<string>(currentProvider?.type || 'GROQ')
    const [apiKey, setApiKey] = useState<string>('')
    const [selectedModel, setSelectedModel] = useState<string>(currentProvider?.model || 'llama-3.3-70b-versatile')
    const [llmSaving, setLlmSaving] = useState(false)
    const [llmSaved, setLlmSaved] = useState(false)

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setLoading(true)
        const formData = new FormData(e.currentTarget)
        await updateAgent(agent.id, formData)
        setLoading(false)
        router.push('/agents')
        router.refresh()
    }

    const handleSaveLLM = async () => {
        setLlmSaving(true)
        try {
            await updateAgentProvider(agent.id, {
                type: selectedLLM,
                model: selectedModel,
                apiKey: apiKey || undefined,
            })
            setLlmSaved(true)
            setTimeout(() => setLlmSaved(false), 3000)
        } catch (err) { console.error(err) } finally { setLlmSaving(false) }
    }

    const selectedLLMOption = LLM_OPTIONS.find(l => l.type === selectedLLM)!

    return (
        <form onSubmit={handleSubmit} className="min-h-screen bg-[#0a0a0c] text-white p-4 md:p-8 font-sans selection:bg-blue-500/30">
            {/* Main Header (Outside the card) */}
            <div className="flex items-center gap-3 mb-12 ml-4">
                <div className="w-10 h-10 bg-linear-to-br from-orange-500 to-red-600 rounded-lg flex items-center justify-center">
                    <Zap className="text-white w-6 h-6 fill-white" />
                </div>
                <h1 className="text-4xl font-black tracking-tighter uppercase italic">
                    LIA <span className="text-white">CLAW</span>
                </h1>
            </div>

            {/* Main Configuration Card (The UI from the Image) */}
            <div className="max-w-[1400px] mx-auto bg-[#13141a] border border-white/5 rounded-[2.5rem] shadow-[0_40px_100px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col">
                
                {/* Internal Card Nav */}
                <div className="px-10 py-6 border-b border-white/5 flex items-center justify-between bg-black/20 backdrop-blur-xl">
                    <div className="flex items-center gap-10">
                        <div className="flex items-center gap-2">
                             <div className="w-6 h-6 bg-orange-500 rounded flex items-center justify-center p-1">
                                <Zap className="text-white fill-white w-4 h-4" />
                             </div>
                             <span className="font-black text-sm tracking-widest uppercase">LIA CLAW</span>
                        </div>
                        <nav className="flex items-center gap-8">
                            {['Dashboard', 'Agents (Active)', 'Analytics', 'Settings'].map((item) => (
                                <button 
                                    key={item}
                                    type="button" 
                                    className={`text-[11px] font-black uppercase tracking-widest transition-all ${item === 'Agents (Active)' ? 'text-blue-400 border-b-2 border-blue-500 pb-1' : 'text-muted-foreground hover:text-white'}`}
                                >
                                    {item}
                                </button>
                            ))}
                        </nav>
                    </div>
                    <div className="flex items-center gap-4">
                        <button type="button" className="p-2 text-muted-foreground hover:text-white transition-colors relative">
                            <Bell className="w-5 h-5" />
                            <div className="absolute top-2 right-2 w-2 h-2 bg-emerald-500 rounded-full border-2 border-[#13141a]" />
                        </button>
                        <button type="button" className="p-2 text-muted-foreground hover:text-white transition-colors">
                            <LogOut className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {/* Card Title */}
                <div className="px-12 py-8 pt-10 flex justify-between items-center">
                    <h2 className="text-3xl font-bold tracking-tight text-white mb-2">
                        Agent Configuration: <span className="text-blue-50/90 tracking-tighter">LIA {agent.name}</span>
                    </h2>

                    <div className="flex items-center gap-4 bg-black/40 px-6 py-3 rounded-2xl border border-white/5">
                        <div className="flex flex-col items-end">
                            <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">System Status</span>
                            <span className={`text-xs font-bold uppercase tracking-tight ${agent.isActive !== false ? 'text-emerald-400' : 'text-red-400'}`}>
                                {agent.isActive !== false ? 'Active Node' : 'Deactivated'}
                            </span>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input 
                                type="checkbox" 
                                name="isActiveToggle"
                                defaultChecked={agent.isActive !== false}
                                className="sr-only peer" 
                                onChange={(e) => {
                                    const input = document.getElementById('isActiveInput') as HTMLInputElement;
                                    if (input) input.value = e.target.checked ? 'true' : 'false';
                                }}
                            />
                            <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:inset-s-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                        <input type="hidden" name="isActive" id="isActiveInput" defaultValue={agent.isActive !== false ? 'true' : 'false'} />
                    </div>
                </div>

                {/* 3 COLUMN CONTENT GRID */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 px-12 pb-12 items-stretch">
                    
                    {/* COL 1: AGENT NETWORK */}
                    <div className="lg:col-span-4 flex flex-col">
                        <div className="bg-[#0b0c10] border border-white/5 rounded-4xl p-8 flex-1 flex flex-col">
                            <h3 className="text-[13px] font-bold text-muted-foreground mb-10 flex items-center gap-2">
                                Agent Network
                            </h3>

                            {/* TREE VISUALIZATION (HARDCODED LAYOUT LIKE IMAGE BUT WITH DATA) */}
                            <div className="flex-1 flex flex-col items-center justify-center gap-12 relative">
                                
                                {/* Orchestrator Node (ROOT) */}
                                <div className="relative z-10">
                                    <div className="absolute -inset-6 bg-purple-600/20 blur-2xl rounded-full animate-pulse" />
                                    <div className="w-52 p-4 rounded-xl bg-purple-600/10 border-2 border-purple-500/30 flex items-center gap-4 relative backdrop-blur-md">
                                        <div className="w-10 h-10 rounded-lg bg-purple-600 flex items-center justify-center shrink-0">
                                            <Share2 className="text-white w-6 h-6" />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-[11px] font-black uppercase text-white leading-tight truncate">Orchestrator</p>
                                            <p className="text-[8px] text-muted-foreground uppercase font-medium">LIA Orchestrator v1.0</p>
                                            <div className="mt-1">
                                                <p className="text-[7px] text-purple-300 font-bold uppercase truncate">Capabilities: Orchestrator, Researcher</p>
                                            </div>
                                        </div>
                                    </div>
                                    {/* Lines Down */}
                                    <div className="absolute left-1/2 -bottom-12 w-0.5 h-12 bg-white/10" />
                                    <div className="absolute left-1/2 -bottom-6 w-52 h-px bg-white/10 -translate-x-1/2" />
                                    <div className="absolute left-0 -bottom-12 w-0.5 h-6 bg-white/10" />
                                    <div className="absolute right-0 -bottom-12 w-0.5 h-6 bg-white/10" />
                                </div>

                                {/* Middle Nodes (Two children) */}
                                <div className="flex gap-4 w-full justify-center">
                                    {/* Researcher Node */}
                                    <div className="w-44 p-3 rounded-lg bg-blue-600/5 border border-blue-500/20 flex flex-col gap-2">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded bg-blue-600 flex items-center justify-center">
                                                <Search className="text-white w-4 h-4" />
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-[9px] font-bold text-white truncate">Researcher (R-1)</p>
                                                <div className="flex items-center gap-1">
                                                    <div className="w-1 h-1 rounded-full bg-emerald-500" />
                                                    <span className="text-[7px] text-emerald-400 font-bold uppercase">Active</span>
                                                </div>
                                            </div>
                                        </div>
                                        <p className="text-[7px] text-muted-foreground uppercase font-medium leading-tight px-1">Capabilities: Researcher, R1, Code Generat...</p>
                                    </div>

                                    {/* Content Writer Node */}
                                    <div className="w-44 p-3 rounded-lg bg-blue-500/5 border border-blue-500/20 flex flex-col gap-2">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded bg-blue-500 flex items-center justify-center">
                                                <PenTool className="text-white w-4 h-4" />
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-[9px] font-bold text-white truncate">Content Writer (W-2)</p>
                                                <div className="flex items-center gap-1">
                                                    <div className="w-1 h-1 rounded-full bg-emerald-500" />
                                                    <span className="text-[7px] text-emerald-400 font-bold uppercase">Active</span>
                                                </div>
                                            </div>
                                        </div>
                                        <p className="text-[7px] text-muted-foreground uppercase font-medium leading-tight px-1">Capabilities: Content Writer, Write Writer</p>
                                    </div>
                                </div>

                                {/* Bottom Nodes (Flow down from Researcher) */}
                                <div className="flex gap-4 w-full justify-center -mt-6">
                                     {/* Code Generator Node */}
                                    <div className="w-44 p-3 rounded-lg bg-orange-600/5 border border-orange-500/20 flex flex-col gap-2">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded bg-orange-600 flex items-center justify-center">
                                                <Code2 className="text-white w-4 h-4" />
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-[9px] font-bold text-white truncate">Code Generator (C-3)</p>
                                                <div className="flex items-center gap-1">
                                                    <div className="w-1 h-1 rounded-full bg-emerald-500" />
                                                    <span className="text-[7px] text-emerald-400 font-bold uppercase">Active</span>
                                                </div>
                                            </div>
                                        </div>
                                        <p className="text-[7px] text-muted-foreground uppercase font-medium leading-tight px-1">Capabilities: Code Generator, Datenater</p>
                                    </div>

                                    {/* Task Scheduler Node */}
                                    <div className="w-44 p-3 rounded-lg bg-orange-500/5 border border-orange-500/20 flex flex-col gap-2">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded bg-orange-600 flex items-center justify-center">
                                                <Activity className="text-white w-4 h-4" />
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-[9px] font-bold text-white truncate">Task Scheduler (S-4)</p>
                                                <div className="flex items-center gap-1">
                                                    <div className="w-1 h-1 rounded-full bg-emerald-500" />
                                                    <span className="text-[7px] text-emerald-400 font-bold uppercase">Active</span>
                                                </div>
                                            </div>
                                        </div>
                                        <p className="text-[7px] text-muted-foreground uppercase font-medium leading-tight px-1">Capabilities: Communicality, Task Scheduler</p>
                                    </div>
                                </div>

                            </div>
                        </div>
                    </div>

                    {/* COL 2: TOOLS & SKILLS */}
                    <div className="lg:col-span-3 flex flex-col gap-8">
                        
                        {/* Tools Section */}
                        <div className="bg-[#0b0c10] border border-white/5 rounded-4xl p-8 flex-1">
                            <h3 className="text-[13px] font-bold text-muted-foreground mb-6 flex items-center gap-2">
                                Tools
                            </h3>
                            <div className="space-y-4">
                                {[
                                    { label: 'Search', icon: Search, color: 'bg-blue-600/10 border-blue-500/20 text-blue-400 icon-bg:bg-blue-600' },
                                    { label: 'API Integrations', icon: Settings2, color: 'bg-indigo-600/10 border-indigo-500/20 text-indigo-400 icon-bg:bg-indigo-600' },
                                    { label: 'Database', icon: Database, color: 'bg-purple-600/10 border-purple-500/20 text-purple-400 icon-bg:bg-purple-600' }
                                ].map((tool) => (
                                    <button
                                        key={tool.label}
                                        type="button"
                                        className={`w-full p-4 rounded-xl border flex items-center gap-4 group transition-all hover:scale-[1.02] ${tool.color}`}
                                    >
                                        <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-black/40 group-hover:bg-black/60 transition-colors">
                                            <tool.icon className="w-5 h-5" />
                                        </div>
                                        <span className="text-xs font-black uppercase tracking-widest text-white">{tool.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Skills Section */}
                        <div className="bg-[#0b0c10] border border-white/5 rounded-4xl p-8 flex-1">
                            <h3 className="text-[13px] font-bold text-muted-foreground mb-6 flex items-center gap-2">
                                Skills
                            </h3>
                            <div className="space-y-4">
                                {[
                                    { label: 'Logic', icon: BrainCircuit, color: 'bg-orange-600/10 border-orange-500/20 text-orange-400' },
                                    { label: 'Analysis', icon: BarChart3, color: 'bg-red-600/10 border-red-500/20 text-red-400' },
                                    { label: 'Communication', icon: MessageSquare, color: 'bg-rose-600/10 border-rose-500/20 text-rose-400' }
                                ].map((skill) => (
                                    <button
                                        key={skill.label}
                                        type="button"
                                        className={`w-full p-4 rounded-xl border flex items-center gap-4 group transition-all hover:scale-[1.02] ${skill.color}`}
                                    >
                                        <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-black/40 group-hover:bg-black/60 transition-colors">
                                            <skill.icon className="w-5 h-5" />
                                        </div>
                                        <span className="text-xs font-black uppercase tracking-widest text-white">{skill.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* COL 3: SYSTEM PROMPT (The "Code" View) */}
                    <div className="lg:col-span-5 flex flex-col">
                        <div className="bg-[#0b0c10] border border-white/5 rounded-4xl p-10 flex-1 flex flex-col">
                            <h3 className="text-[13px] font-bold text-muted-foreground mb-8">
                                System Prompt
                            </h3>
                            
                            <div className="flex-1 bg-black/40 rounded-2xl border border-white/5 p-6 flex flex-col relative overflow-hidden group/editor">
                                {/* Line Numbers */}
                                <div className="absolute left-0 top-0 bottom-0 w-10 bg-black/20 border-r border-white/5 flex flex-col items-center py-6 text-[10px] font-mono text-white/10 select-none">
                                    {Array.from({length: 18}).map((_, i) => (
                                        <span key={i} className="leading-relaxed h-6">{i + 1}</span>
                                    ))}
                                </div>

                                {/* Fake Code Content like Image */}
                                <div className="pl-10 text-[13px] font-mono text-white/80 leading-relaxed overflow-y-auto scrollbar-none">
                                    <p className="h-6"><span className="text-blue-400">set_role</span>(Orchestrator);</p>
                                    <p className="h-6"><span className="text-blue-400">define_task</span>(Analysis);</p>
                                    <p className="h-6 text-white/30 pt-2 font-black">// high level:</p>
                                    <p className="h-6"><span className="text-blue-400">utilize_tools</span>(WebSearch, API);</p>
                                    <p className="h-6"><span className="text-blue-400">utilize_tools</span>(WebSearch, API);</p>
                                    <p className="h-6"><span className="text-blue-400">utilize_tools</span>(Analysis);</p>
                                    <p className="h-6"><span className="text-blue-400">utilize_tools</span>(Cess);</p>
                                    <p className="h-6 text-white/20">...</p>
                                    <p className="h-6 text-white/30 pt-4 font-black">// high level:</p>
                                    <p className="h-6"><span className="text-blue-400">define_task</span>(Task);</p>
                                    <p className="h-6"><span className="text-blue-400">define_task</span>(Conioction);</p>
                                    <p className="h-6 text-white/20">...</p>
                                </div>

                                {/* Actual Textarea Hidden but functional */}
                                <textarea 
                                    name="prompt"
                                    defaultValue={agent.prompt}
                                    className="absolute inset-0 bg-transparent pl-16 pr-6 py-6 text-[13px] font-mono leading-relaxed text-transparent caret-blue-500 focus:outline-none scrollbar-thin scrollbar-thumb-white/10"
                                />

                                {/* Floating Buttons from Image */}
                                <div className="mt-auto pt-10 flex items-center justify-between">
                                    <button 
                                        type="submit"
                                        disabled={loading}
                                        className="bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white px-10 py-3.5 rounded-xl font-bold text-xs shadow-xl shadow-blue-600/20 active:scale-95 transition-all flex items-center gap-2"
                                    >
                                        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Changes'}
                                    </button>
                                    <button 
                                        type="button"
                                        onClick={() => router.back()}
                                        className="text-muted-foreground hover:text-white font-bold text-xs"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Background Decorative Nebula (Subtle) */}
            <div className="fixed inset-0 pointer-events-none -z-50 opacity-20">
                <div className="absolute top-[20%] right-[10%] w-[800px] h-[800px] bg-blue-600/10 rounded-full blur-[150px] animate-pulse" />
                <div className="absolute bottom-[20%] left-[10%] w-[600px] h-[600px] bg-purple-600/10 rounded-full blur-[150px] animate-pulse" style={{ animationDelay: '2s' }} />
            </div>
        </form>
    )
}
