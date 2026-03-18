'use client'

import { useState, useTransition, useEffect } from 'react'
import { useRouter } from 'next/navigation'

import { Building2, ShieldCheck, Zap, BrainCircuit, Bot, Box, Check, X, Search, Loader2, History as HistoryIcon, Plus, UserPlus, Trash2, Mail, Lock, Shield, Share2, PenTool, Code2, Activity, Layout, Network, Terminal, Palette, Wand2, Database as DbIcon, Cpu, ChevronRight, LayoutDashboard, Users, Save, MessageSquareText, Wrench } from 'lucide-react'
import { toggleAgencyResource, updateAgencySaaS, createAgencyWithAdmin, deleteAgency, updateAgencyPermissions, updateAgencyAdmin } from './actions'
import Link from 'next/link'
import BlueprintFlow from './BlueprintFlow'
import AgencyWizard from '@/components/agencies/AgencyWizard'
// Version 3.1 - Enhanced Interactive Logic
import { updateAgent } from '@/app/agents/actions'

// --- Permissions Panel Component ---
const PERM_ROWS = [
    { label: 'Orquestrador e Agentes', key: 'Agents' },
    { label: 'Sub-agentes', key: 'SubAgents' },
    { label: 'Habilidades (Skills)', key: 'Skills' },
    { label: 'Ferramentas', key: 'Tools', overrides: { Edit: 'Activate' } },
    { label: 'Canais', key: 'Channels', overrides: { Create: 'Connect' } },
    { label: 'Usuários', key: 'Users' },
] as const

function PermissionsPanel({ agency }: { agency: any }) {
    const [perms, setPerms] = useState<Record<string, boolean>>(agency.permissions ?? {})
    const [saving, setSaving] = useState<string | null>(null)

    // resync when agency changes
    useEffect(() => {
        setPerms(agency.permissions ?? {})
    }, [agency.id, agency.permissions])

    const toggle = async (permKey: string) => {
        const newVal = !perms[permKey]
        setPerms(prev => ({ ...prev, [permKey]: newVal }))
        setSaving(permKey)
        try {
            await updateAgencyPermissions(agency.id, { [permKey]: newVal })
        } catch (err: any) {
            // rollback on error
            setPerms(prev => ({ ...prev, [permKey]: !newVal }))
            alert('Erro ao salvar permissão: ' + err.message)
        } finally {
            setSaving(null)
        }
    }

    return (
        <div className="bg-white/5 border border-white/10 rounded-3xl p-6 space-y-6">
            <div className="flex items-center gap-2 text-white font-black border-b border-white/5 pb-4">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <h3>Permissões de Atividade</h3>
                <span className="ml-auto text-[10px] uppercase text-muted-foreground font-bold tracking-widest">Visualizar · Criar · Editar · Deletar</span>
            </div>
            <div className="space-y-2">
                {PERM_ROWS.map((res) => (
                    <div key={res.key} className="grid grid-cols-5 items-center gap-2 p-3 bg-black/20 rounded-2xl">
                        <div className="col-span-1 text-sm font-bold text-white/70">{res.label}</div>
                        {(['View', 'Create', 'Edit', 'Delete'] as const).map(action => {
                            const finalAction = (res as any).overrides?.[action] ?? action
                            const permKey = `can${finalAction}${res.key}`
                            const isEnabled = perms[permKey] ?? false
                            const isSaving = saving === permKey
                            return (
                                <button
                                    key={action}
                                    onClick={() => toggle(permKey)}
                                    disabled={isSaving}
                                    className={`mx-auto w-9 h-9 rounded-xl flex items-center justify-center border transition-all relative
                                        ${isEnabled
                                            ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400 shadow-sm shadow-emerald-500/20'
                                            : 'bg-white/5 border-white/10 text-white/30 hover:border-white/30 hover:text-white/60'
                                        }
                                        ${isSaving ? 'opacity-60 cursor-wait' : 'cursor-pointer hover:scale-105 active:scale-95'}
                                    `}
                                    title={`${action} ${res.label}: ${isEnabled ? 'Ativado (clique para desativar)' : 'Desativado (clique para ativar)'}`}
                                >
                                    {isSaving
                                        ? <Loader2 className="w-4 h-4 animate-spin" />
                                        : isEnabled
                                            ? <Check className="w-4 h-4" />
                                            : <X className="w-4 h-4" />
                                    }
                                </button>
                            )
                        })}
                    </div>
                ))}
            </div>
        </div>
    )
}

function PermissionsBlueprint({ 
    agency, 
    resources, 
    onToggleResource, 
    onTogglePerm 
}: { 
    agency: any, 
    resources: any, 
    onToggleResource: any, 
    onTogglePerm: any 
}) {
    const [perms, setPerms] = useState<Record<string, boolean>>(agency.permissions ?? {})
    const [hiddenTypes, setHiddenTypes] = useState<string[]>([])
    const [editingAgent, setEditingAgent] = useState<any>(null)
    const [isSavingAgent, setIsSavingAgent] = useState(false)
    
    useEffect(() => {
        setPerms(agency.permissions ?? {})
    }, [agency.id, agency.permissions])

    const providers = resources.providers || []


    const toggleFilter = (type: string) => {
        setHiddenTypes(prev => 
            prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
        )
    }

    const handleSaveAgent = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!editingAgent) return
        
        setIsSavingAgent(true)
        const formData = new FormData(e.currentTarget as HTMLFormElement)
        try {
            await updateAgent(editingAgent.id, formData)
            setEditingAgent(null)
        } catch (error) {
            console.error("Erro ao salvar agente:", error)
            alert("Erro ao salvar alterações no agente.")
        } finally {
            setIsSavingAgent(false)
        }
    }

    const togglePermGroup = (keys: string[]) => {
        const anyDisabled = keys.some(k => !perms[k])
        const update: any = {}
        keys.forEach(k => update[k] = anyDisabled)
        onTogglePerm(agency.id, update)
    }

    return (
        <div className="bg-[#0b0c10] border border-white/10 rounded-4xl p-10 space-y-10 animate-in zoom-in-95 duration-500 overflow-hidden relative">
            <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/5 blur-[120px] pointer-events-none" />
            
            <div className="flex justify-between items-center bg-white/5 p-4 rounded-3xl border border-white/5 relative z-10">
                <div className="flex flex-col gap-1">
                    <h3 className="text-xl font-black tracking-tight text-white flex items-center gap-2">
                        <LayoutDashboard className="w-5 h-5 text-blue-500" />
                        Mapa Visual de Permissões <span className="text-xs text-blue-500/50 uppercase font-black ml-2 px-2 py-0.5 border border-blue-500/20 rounded-md">BluePrint Mode</span>
                    </h3>
                    <div className="text-[9px] font-bold text-muted-foreground uppercase tracking-[0.2em] ml-7">Interactive Node Graph v3.0</div>
                </div>

                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1 bg-black/40 p-1.5 rounded-2xl border border-white/5">
                        <button 
                            type="button"
                            onClick={() => toggleFilter('subagents')}
                            className={`p-2 rounded-xl transition-all flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest ${hiddenTypes.includes('subagents') ? 'bg-white/5 text-muted-foreground' : 'bg-blue-600/20 text-blue-400 ring-1 ring-blue-500/30'}`}
                            title="Alternar Sub-Agentes"
                        >
                            <Cpu className="w-4 h-4" />
                            {hiddenTypes.includes('subagents') ? 'Mostrar Subs' : 'Ocultar Subs'}
                        </button>
                        <button 
                            type="button"
                            onClick={() => toggleFilter('resources')}
                            className={`p-2 rounded-xl transition-all flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest ${hiddenTypes.includes('resources') ? 'bg-white/5 text-muted-foreground' : 'bg-orange-600/20 text-orange-400 ring-1 ring-orange-500/30'}`}
                            title="Alternar Ferramentas/Skills"
                        >
                            <Wrench className="w-4 h-4" />
                            {hiddenTypes.includes('resources') ? 'Mostrar Recursos' : 'Ocultar Recursos'}
                        </button>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-12 gap-8 items-stretch relative z-10">
                <div className="col-span-8 flex flex-col gap-6">
                    <BlueprintFlow 
                        agency={agency}
                        resources={resources}
                        onToggleResource={onToggleResource}
                        onTogglePerm={onTogglePerm}
                        hiddenTypes={hiddenTypes}
                        onEditAgent={(agent: any) => setEditingAgent(agent)}
                    />
                </div>

                <div className="col-span-4 flex flex-col">
                    <div className="bg-black/60 border border-white/5 rounded-4xl p-8 flex-1 flex flex-col relative overflow-hidden group/manifest">
                        <div className="absolute top-6 left-8 text-[10px] font-black text-muted-foreground uppercase opacity-30 tracking-[0.2em]">Genetics Manifesto IA</div>
                        <div className="mt-8 flex-1 bg-black/40 rounded-2xl border border-white/5 p-6 font-mono text-[11px] text-white/70 overflow-y-auto leading-relaxed overflow-x-hidden relative">
                            <div className="absolute top-0 right-0 p-4 opacity-20 pointer-events-none">
                                <Terminal className="w-10 h-10" />
                            </div>
                            
                            <div className="text-muted-foreground mb-4 select-none">
                                <span className="text-emerald-500">//</span> Neural Configuration Blueprint v2.0.4<br/>
                                <span className="text-emerald-500">//</span> Real-time Deployment Active
                            </div>

                            <div><span className="text-purple-400">const</span> <span className="text-blue-400">GeneticsProfile</span> = {"{"}</div>
                            <div className="pl-4">
                                <div className="group/line py-0.5 hover:bg-white/5 transition-colors">
                                    <span className="text-orange-400">id:</span> <span className="text-emerald-400">"{agency.id.slice(0, 8)}..."</span>,
                                </div>
                                <div className="group/line py-0.5 hover:bg-white/5 transition-colors">
                                    <span className="text-orange-400">agency:</span> <span className="text-emerald-400">"{agency.name}"</span>,
                                </div>
                                <div className="group/line py-0.5 hover:bg-white/5 transition-colors">
                                    <span className="text-orange-400">status:</span> <span className="text-emerald-400">"STABLE_DEPLOYMENT"</span>,
                                </div>
                                <div className="group/line py-0.5 hover:bg-white/5 transition-colors">
                                    <span className="text-orange-400">enabledModules:</span> [
                                    <div className="pl-4">
                                         {perms.canCreateAgents && <div className="text-blue-300">"ORCHESTRATOR_MASTER_LIA",</div>}
                                         {perms.canCreateSubAgents && <div className="text-blue-300">"AUTONOMOUS_RESEARCH_NODE",</div>}
                                         {perms.canCreateSkills && <div className="text-blue-300">"NEURAL_SKILL_EXPANSION",</div>}
                                         {perms.canConnectChannels && <div className="text-blue-300">"VOICE_OMNICHANNEL_API",</div>}
                                         {perms.canCreateUsers && <div className="text-blue-300">"MULTI_ADMIN_CORE",</div>}
                                    </div>
                                    <div className="pl-0">],</div>
                                </div>
                                <div className="group/line py-0.5 hover:bg-white/5 transition-colors">
                                    <span className="text-orange-400">activeResources:</span> {"{"}
                                    <div className="pl-4">
                                        <div><span className="text-blue-400">tools:</span> {agency.allowedTools?.length || 0},</div>
                                        <div><span className="text-blue-400">skills:</span> {agency.agencySkills?.length || 0}</div>
                                    </div>
                                    <div>{"}"}</div>
                                </div>
                            </div>
                            <div>{"}"};</div>
                            
                            <div className="mt-8 pt-6 border-t border-white/5">
                                <div className="flex items-center gap-2 text-blue-400/50 mb-2">
                                    <Wand2 className="w-3 h-3" />
                                    <span className="text-[9px] font-black uppercase tracking-widest">Compiler Output</span>
                                </div>
                                <div className="bg-black/20 rounded-lg p-3 text-[9px] text-blue-300 flex flex-col gap-1">
                                    <div className="flex items-center justify-between">
                                        <span>Status: SUCCESS</span>
                                        <span className="opacity-50">10ms lag</span>
                                    </div>
                                    <div className="opacity-70 italic text-[8px]">neural architecture successfully recompiled for "{agency.name}"...</div>
                                </div>
                            </div>
                        </div>
                        
                        <div className="mt-6 flex flex-col gap-2">
                             <div className="flex items-center justify-between px-2">
                                 <span className="text-[10px] font-black text-white/30 uppercase tracking-[0.2em]">Sincronização Cloud</span>
                                 <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                             </div>
                             <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                                 <div className="h-full bg-blue-600 w-full animate-progress" />
                             </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* AGENT EDITOR SIDEBAR */}
            {editingAgent && (
                <div className="fixed inset-0 z-50 flex justify-end animate-in fade-in duration-300">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setEditingAgent(null)} />
                    <div className="relative w-[450px] h-full bg-[#0b0c10] border-l border-white/10 shadow-2xl flex flex-col animate-in slide-in-from-right duration-500">
                        <div className="p-8 border-b border-white/5 flex justify-between items-center bg-linear-to-r from-blue-600/10 to-transparent">
                            <div className="space-y-1">
                                <h2 className="text-2xl font-black text-white uppercase tracking-tighter flex items-center gap-3">
                                    <Bot className="w-6 h-6 text-blue-500" />
                                    Editar Agente
                                </h2>
                                <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest leading-none">Configuração Neural Direta</p>
                            </div>
                            <button onClick={() => setEditingAgent(null)} className="p-3 hover:bg-white/5 rounded-2xl transition-colors">
                                <X className="w-6 h-6 text-white" />
                            </button>
                        </div>
                        
                        <form id="agent-edit-form" onSubmit={handleSaveAgent} className="flex-1 overflow-y-auto p-8 space-y-8">
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Identidade do Agente</label>
                                    <input 
                                        name="name"
                                        defaultValue={editingAgent.name}
                                        className="w-full bg-black/40 border border-white/5 rounded-2xl p-4 text-white outline-none focus:ring-2 ring-blue-500/30 transition-all font-bold"
                                        placeholder="Nome do especialista..."
                                        required
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1">Papel / Especialidade</label>
                                    <input 
                                        name="role"
                                        defaultValue={editingAgent.role}
                                        className="w-full bg-black/40 border border-white/5 rounded-2xl p-4 text-white outline-none focus:ring-2 ring-blue-500/30 transition-all font-bold"
                                        placeholder="Ex: Consultor Jurídico Master"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-muted-foreground uppercase tracking-widest ml-1 flex items-center gap-2">
                                        <MessageSquareText className="w-3 h-3 text-blue-500" />
                                        Prompt de Personalidade (Core Instruction)
                                    </label>
                                    <textarea 
                                        name="prompt"
                                        defaultValue={editingAgent.prompt}
                                        rows={8}
                                        className="w-full bg-black/40 border border-white/5 rounded-2xl p-6 text-[13px] text-white/80 outline-none focus:ring-2 ring-blue-500/30 transition-all font-mono leading-relaxed resize-none"
                                        placeholder="Defina as instruções profundas deste agente..."
                                    />
                                </div>

                                <div className="p-6 rounded-3xl bg-white/5 border border-white/10 space-y-4">
                                    <div className="flex items-center gap-3 border-b border-white/5 pb-4 mb-4">
                                        <Cpu className="w-5 h-5 text-blue-400" />
                                        <h4 className="font-bold text-sm text-white uppercase tracking-widest">Motor Neural (LLM)</h4>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-1">
                                            <label className="text-[9px] uppercase font-bold text-muted-foreground ml-1">Provider</label>
                                            <select 
                                                name="providerType"
                                                defaultValue={editingAgent.aiProvider?.type || 'GROQ'}
                                                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white text-xs font-bold outline-none"
                                            >
                                                <option value="GROQ">Groq</option>
                                                <option value="OPENAI">OpenAI / Custom</option>
                                                <option value="CLAUDE">Anthropic</option>
                                                <option value="OLLAMA">Ollama (Local)</option>
                                                <option value="DEEPSEEK">DeepSeek</option>
                                            </select>
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[9px] uppercase font-bold text-muted-foreground ml-1">Modelo</label>
                                            <input 
                                                name="providerModel"
                                                defaultValue={editingAgent.aiProvider?.model || ''}
                                                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white text-xs font-bold outline-none"
                                                placeholder="llama-3.3-70b..."
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[9px] uppercase font-bold text-muted-foreground ml-1">Chave API (Opcional)</label>
                                        <input 
                                            name="providerKey"
                                            type="password"
                                            className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white text-xs font-bold outline-none"
                                            placeholder="Deixe em branco para usar a chave do sistema"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[9px] uppercase font-bold text-muted-foreground ml-1">Custom Base URL (vLLM/Ollama)</label>
                                        <input 
                                            name="providerUrl"
                                            defaultValue={editingAgent.aiProvider?.baseUrl || ''}
                                            className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white text-xs font-bold outline-none"
                                            placeholder="http://localhost:11434/v1"
                                        />
                                    </div>
                                </div>

                                <div className="p-6 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${editingAgent.isActive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                                            <Shield className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-sm text-white">Status do Agente</h4>
                                            <p className="text-[10px] text-muted-foreground uppercase tracking-widest">{editingAgent.isActive ? 'Ativo no Fluxo' : 'Desativado / Offline'}</p>
                                        </div>
                                    </div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input 
                                            type="checkbox" 
                                            name="isActiveToggle"
                                            defaultChecked={editingAgent.isActive}
                                            onChange={(e) => setEditingAgent({...editingAgent, isActive: e.target.checked})}
                                            className="sr-only peer" 
                                        />
                                        <div className="w-14 h-8 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:inset-s-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-blue-600"></div>
                                    </label>
                                    <input type="hidden" name="isActive" value={editingAgent.isActive ? 'true' : 'false'} />
                                </div>


                                <input type="hidden" name="id" value={editingAgent.id} />
                                <input type="hidden" name="aiProviderId" value={editingAgent.aiProviderId || ''} />
                            </div>
                        </form>

                        <div className="p-8 bg-black/40 border-t border-white/5 flex gap-4">
                            <button 
                                type="button"
                                onClick={() => setEditingAgent(null)}
                                className="flex-1 py-4 px-6 rounded-2xl border border-white/10 text-white font-black uppercase text-xs tracking-widest hover:bg-white/5 transition-all"
                            >
                                Cancelar
                            </button>
                            <button 
                                type="submit"
                                form="agent-edit-form"
                                disabled={isSavingAgent}
                                className="flex-2 py-4 px-6 rounded-2xl bg-blue-600 shadow-[0_0_20px_rgba(37,99,235,0.4)] text-white font-black uppercase text-xs tracking-widest hover:bg-blue-500 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                            >
                                {isSavingAgent ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        Sincronizando...
                                    </>
                                ) : (
                                    <>
                                        <Save className="w-4 h-4" />
                                        Salvar Alterações
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default function AgencyManagement({ agencies, resources }: { agencies: any[], resources: any }) {
    const router = useRouter()
    const [isPending, startTransition] = useTransition()

    const [searchTerm, setSearchTerm] = useState('')
    const [selectedAgencyId, setSelectedAgencyId] = useState<string | null>(null)
    const [showCreateModal, setShowCreateModal] = useState(false)
    const [viewMode, setViewMode] = useState<'standard' | 'blueprint'>('standard')
    const [formData, setFormData] = useState({
        name: '',
        slug: '',
        adminName: '',
        adminEmail: '',
        adminPassword: '',
        initEliteSystem: true
    })

    const selectedAgency = agencies.find(a => a.id === selectedAgencyId)

    const filteredAgencies = agencies.filter(a => 
        a.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        a.slug.toLowerCase().includes(searchTerm.toLowerCase())
    )

    const handleToggle = (agencyId: string, resourceId: string, type: any, isEnabled: boolean) => {
        startTransition(async () => {
            try {
                await toggleAgencyResource(agencyId, resourceId, type, !isEnabled)
            } catch (error) {
                console.error("Erro ao atualizar recurso:", error)
                alert("Falha ao salvar no banco.")
            }
        })
    }

    const handleCreateAgency = async (e: React.FormEvent) => {
        e.preventDefault()
        startTransition(async () => {
            try {
                await createAgencyWithAdmin(formData)
                setShowCreateModal(false)
                setFormData({ name: '', slug: '', adminName: '', adminEmail: '', adminPassword: '', initEliteSystem: true })
            } catch (error: any) {
                alert(error.message)
            }
        })
    }

    const handleDeleteAgency = async (agencyId: string) => {
        if (!confirm("Tem certeza que deseja deletar esta agência? Todos os agentes e dados serão perdidos.")) return
        startTransition(async () => {
            try {
                await deleteAgency(agencyId)
                setSelectedAgencyId(null)
            } catch (error: any) {
                alert(error.message)
            }
        })
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-4xl font-black tracking-tight gradient-text">Gestão Master</h1>
                    <p className="text-muted-foreground mt-1">Controle de permissões e recursos por empresa.</p>
                </div>
                <button 
                    onClick={() => setShowCreateModal(true)}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-2xl font-bold transition-all shadow-lg shadow-blue-600/20 active:scale-95"
                >
                    <Plus className="w-5 h-5" />
                    Novo Cliente Pro
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-[800px]">
                {/* List of Agencies */}
                <div className="lg:col-span-3 glass-card rounded-3xl p-6 flex flex-col h-full overflow-hidden">
                    <div className="relative mb-6">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <input 
                            placeholder="Buscar Agência..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="w-full bg-black/20 border border-white/5 rounded-2xl pl-12 pr-4 py-3 text-sm focus:ring-2 focus:ring-blue-500/40 outline-none transition-all"
                        />
                    </div>
                    
                    <div className="space-y-2 overflow-y-auto pr-2 custom-scrollbar flex-1">
                        {filteredAgencies.map((agency) => (
                            <button
                                key={agency.id}
                                onClick={() => setSelectedAgencyId(agency.id)}
                                className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all border ${
                                    selectedAgencyId === agency.id 
                                    ? 'bg-blue-600/20 border-blue-500/50 scale-[1.02]' 
                                    : 'bg-white/5 border-transparent hover:bg-white/10 hover:border-white/10'
                                } text-left`}
                            >
                                <div className="w-12 h-12 rounded-xl bg-linear-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20 text-white font-bold text-lg shrink-0">
                                    {agency.name[0]}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start">
                                        <div className="font-bold truncate text-sm">{agency.name}</div>
                                    </div>
                                    <div className="text-[10px] text-muted-foreground">{agency._count.agents} Agentes • {agency.usageCount} msgs</div>
                                    <div className="w-full h-1 bg-white/5 rounded-full mt-2 overflow-hidden">
                                        <div 
                                            className="h-full bg-blue-500 transition-all duration-500"
                                            style={{ width: `${Math.min((agency.usageCount / agency.usageLimit) * 100, 100)}%` }}
                                        />
                                    </div>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Resource Management & Monitoring */}
                <div className="lg:col-span-9 glass-card rounded-3xl p-8 h-full flex flex-col overflow-hidden">
                    {selectedAgency ? (
                        <div className="space-y-8 flex-1 flex flex-col overflow-hidden">
                            <div className="flex items-center gap-4 border-b border-white/5 pb-6">
                                <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center text-blue-500 font-bold text-2xl">
                                    <Building2 className="w-8 h-8" />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-black">{selectedAgency.name}</h2>
                                    <p className="text-sm text-muted-foreground">ID: {selectedAgency.id} • Slug: {selectedAgency.slug}</p>
                                </div>
                                <div className="ml-auto flex flex-col items-end gap-2 text-right">
                                     <button 
                                         onClick={() => handleDeleteAgency(selectedAgency.id)}
                                         className="p-2 text-red-500 hover:bg-red-500/10 rounded-xl transition-all"
                                         title="Deletar Agência"
                                     >
                                         <Trash2 className="w-5 h-5" />
                                     </button>
                                     <Link 
                                         href={`/agents?agencyId=${selectedAgency.id}`}
                                         className="flex items-center gap-2 text-[10px] text-blue-400 font-black uppercase hover:underline"
                                     >
                                         <Bot className="w-3 h-3" /> Visualizar Agentes desta Agência
                                     </Link>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <button 
                                    onClick={() => setViewMode('standard')}
                                    className={`flex-1 py-4 rounded-3xl font-black text-xs uppercase tracking-widest transition-all border ${viewMode === 'standard' ? 'bg-white/10 border-white/20 text-white' : 'bg-transparent border-transparent text-muted-foreground hover:text-white'}`}
                                >
                                    Dados e Tabela
                                </button>
                                <button 
                                    onClick={() => setViewMode('blueprint')}
                                    className={`flex-1 py-4 rounded-3xl font-black text-xs uppercase tracking-widest transition-all border ${viewMode === 'blueprint' ? 'bg-blue-600/20 border-blue-500/40 text-blue-400' : 'bg-transparent border-transparent text-muted-foreground hover:text-white'}`}
                                >
                                    Visual Blueprint IA
                                </button>
                            </div>

                            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                                {viewMode === 'standard' ? (
                                    <div className="space-y-8">
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                            <div className="bg-black/40 border border-white/5 rounded-2xl p-4">
                                                <div className="flex items-center gap-2 text-blue-400 mb-2">
                                                    <Zap className="w-4 h-4" />
                                                    <span className="text-xs font-bold uppercase tracking-wider">Uso do Ciclo</span>
                                                </div>
                                                <div className="text-2xl font-black">{selectedAgency.usageCount} <span className="text-xs text-muted-foreground font-normal">/ {selectedAgency.usageLimit}</span></div>
                                            </div>
                                            <div className="bg-black/40 border border-white/5 rounded-2xl p-4">
                                                <div className="flex items-center gap-2 text-green-400 mb-2">
                                                    <Activity className="w-4 h-4" />
                                                    <span className="text-xs font-bold uppercase tracking-wider">Créditos LIA ($)</span>
                                                </div>
                                                <div className="text-2xl font-black">${(selectedAgency.credits ?? 0).toFixed(2)}</div>
                                            </div>
                                            <div className="bg-black/40 border border-white/5 rounded-2xl p-4 flex flex-col justify-center">
                                                <label className="text-[10px] font-bold uppercase text-muted-foreground mb-1">Provider Padrão</label>
                                                <select 
                                                    defaultValue={selectedAgency.standardProviderId || ''}
                                                    onChange={(e) => startTransition(() => updateAgencySaaS(selectedAgency.id, { standardProviderId: e.target.value }))}
                                                    className="bg-transparent text-xs font-bold text-blue-400 outline-none w-full"
                                                >
                                                    <option value="">Global Default</option>
                                                    {resources.providers?.map((p: any) => (
                                                        <option key={p.id} value={p.id}>{p.name}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>

                                        <div className="bg-white/5 border border-white/10 rounded-3xl p-6 space-y-4">
                                            <div className="flex items-center gap-2 text-white font-bold">
                                                <ShieldCheck className="w-5 h-5 text-blue-400" />
                                                <h3>Ajustes de SaaS (Master Only)</h3>
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="space-y-1">
                                                    <label className="text-[10px] uppercase font-bold text-muted-foreground">Limite Ciclo</label>
                                                    <input 
                                                        type="number"
                                                        defaultValue={selectedAgency.usageLimit}
                                                        onBlur={(e) => startTransition(() => updateAgencySaaS(selectedAgency.id, { usageLimit: parseInt(e.target.value) }))}
                                                        className="w-full bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-sm outline-none focus:border-blue-500/50"
                                                    />
                                                </div>
                                                <div className="space-y-1">
                                                    <label className="text-[10px] uppercase font-bold text-muted-foreground">Saldo Créditos</label>
                                                    <input 
                                                        type="number"
                                                        step="0.01"
                                                        defaultValue={selectedAgency.credits}
                                                        onBlur={(e) => startTransition(() => updateAgencySaaS(selectedAgency.id, { credits: parseFloat(e.target.value) }))}
                                                        className="w-full bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-sm outline-none focus:border-green-500/50"
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="bg-white/5 border border-white/10 rounded-3xl p-6 space-y-4">
                                            <div className="flex items-center gap-2 text-white font-bold">
                                                <Mail className="w-5 h-5 text-purple-400" />
                                                <h3>Dados do Administrador (Dono)</h3>
                                            </div>
                                            {selectedAgency.users?.[0] ? (
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div className="space-y-1">
                                                        <label className="text-[10px] uppercase font-bold text-muted-foreground">Nome</label>
                                                        <input 
                                                            type="text"
                                                            defaultValue={selectedAgency.users[0].name || ''}
                                                            onBlur={(e) => startTransition(() => updateAgencyAdmin(selectedAgency.users[0].id, { name: e.target.value }))}
                                                            className="w-full bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-sm outline-none focus:border-purple-500/50"
                                                        />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <label className="text-[10px] uppercase font-bold text-muted-foreground">E-mail</label>
                                                        <input 
                                                            type="email"
                                                            defaultValue={selectedAgency.users[0].email || ''}
                                                            onBlur={(e) => startTransition(() => updateAgencyAdmin(selectedAgency.users[0].id, { email: e.target.value }))}
                                                            className="w-full bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-sm outline-none focus:border-purple-500/50"
                                                        />
                                                    </div>
                                                    <div className="col-span-2 space-y-1 pt-2">
                                                        <label className="text-[10px] uppercase font-bold text-muted-foreground flex items-center gap-1">
                                                            <Lock className="w-3 h-3" /> Mudar Senha
                                                        </label>
                                                        <div className="flex gap-2">
                                                            <input 
                                                                type="password"
                                                                placeholder="Nova senha..."
                                                                id={`pwd-${selectedAgency.users[0].id}`}
                                                                className="flex-1 bg-black/20 border border-white/5 rounded-xl px-3 py-2 text-sm outline-none focus:border-red-500/50"
                                                            />
                                                            <button 
                                                                onClick={() => {
                                                                    const el = document.getElementById(`pwd-${selectedAgency.users[0].id}`) as HTMLInputElement
                                                                    if (el.value) {
                                                                        startTransition(() => updateAgencyAdmin(selectedAgency.users[0].id, { password: el.value }))
                                                                        el.value = ''
                                                                    }
                                                                }}
                                                                className="bg-red-500/20 text-red-400 border border-red-500/40 px-4 py-2 rounded-xl text-xs font-bold hover:bg-red-500/30 transition-all shadow-lg shadow-red-500/10"
                                                            >
                                                                Resetar
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            ) : (
                                                <p className="text-xs text-red-400 italic">Administrador não vinculado.</p>
                                            )}
                                        </div>

                                        <PermissionsPanel agency={selectedAgency} />
                                    </div>
                                ) : (
                                    <PermissionsBlueprint 
                                        agency={selectedAgency} 
                                        resources={resources} 
                                        onToggleResource={handleToggle}
                                        onTogglePerm={(agencyId: string, perms: any) => startTransition(() => updateAgencyPermissions(agencyId, perms))}
                                    />
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-center opacity-50">
                            <ShieldCheck className="w-16 h-16 mb-4 text-muted-foreground" />
                            <h3 className="text-xl font-bold text-white">Selecione uma Empresa</h3>
                            <p className="text-sm">Escolha na lista ao lado para gerenciar permissões e recursos.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal de Criação (Wizard v3.0) */}
            {showCreateModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl animate-in fade-in duration-500">
                    <button 
                        onClick={() => setShowCreateModal(false)} 
                        className="absolute top-10 right-10 p-4 bg-white/5 hover:bg-white/10 rounded-full text-white transition-all z-50"
                    >
                        <X className="w-8 h-8" />
                    </button>
                    
                    <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto custom-scrollbar">
                        <AgencyWizard 
                            onSuccess={() => {
                                setShowCreateModal(false)
                                router.refresh()
                            }}
                            onCancel={() => setShowCreateModal(false)}
                        />
                    </div>
                </div>
            )}
        </div>
    )
}
