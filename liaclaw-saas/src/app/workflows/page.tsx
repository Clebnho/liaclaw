'use client'

import { useEffect, useState, useCallback } from 'react'
import { 
  Zap, Clock, BarChart3, Home, UserPlus, Shuffle, Heart, PenTool, Search, 
  AlertTriangle, Flame, UserCheck, CalendarCheck, Plus, Trash2, Edit3, 
  Power, PowerOff, Eye, Building2, ChevronDown, ChevronRight, X, Check,
  Mail, MessageSquare, Target
} from 'lucide-react'
import { 
  getWorkflows, deleteWorkflow, toggleWorkflowActive, 
  toggleWorkflowForAgency, getAgencies 
} from './actions'
import Link from 'next/link'

const ICONS: Record<string, any> = {
  Zap, Clock, BarChart3, Home, UserPlus, Shuffle, Heart, PenTool, Search,
  FileWarning: AlertTriangle, Flame, UserCheck, CalendarCheck,
  Mail, MessageSquare, Target
}

const CATEGORY_LABELS: Record<string, string> = {
  LEAD_MANAGEMENT: '🎯 Prospecção & Leads',
  SALES: '💰 Vendas & Conversão',
  CRM: '🤝 Relacionamento (CRM)',
  MARKETING: '📢 Marketing Digital',
  GROWTH: '🚀 Crescimento (Growth)',
  SOCIAL_MEDIA: '📱 Redes Sociais',
  SEO: '🔍 SEO & Conteúdo',
  OPERATIONS: '⚙️ Atendimento & Operações',
  STRATEGY: '🧠 Estratégia & Planejamento',
  POST_SALE: '💝 Pós-Venda & CS',
  SUPPORT: '🛠️ Suporte Técnico',
  ANALYTICS: '📊 Dados & BI',
}

const CATEGORY_ORDER = [
  'LEAD_MANAGEMENT', 'SALES', 'CRM', 'MARKETING', 'GROWTH', 
  'SOCIAL_MEDIA', 'SEO', 'OPERATIONS', 'STRATEGY', 'POST_SALE', 'SUPPORT', 'ANALYTICS'
]

export default function WorkflowsPage() {
  const [workflows, setWorkflows] = useState<any[]>([])
  const [agencies, setAgencies] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [expandedAgency, setExpandedAgency] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      console.log('[Workflows] Carregando dados...')
      const [wfs, ags] = await Promise.all([getWorkflows(), getAgencies()])
      console.log('[Workflows] Recebido:', wfs?.length, 'fluxos e', ags?.length, 'agências')
      setWorkflows(wfs || [])
      setAgencies(ags || [])
    } catch (error) {
      console.error('[Workflows] Erro ao carregar:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadData() }, [loadData])

  const grouped = CATEGORY_ORDER.reduce((acc, cat) => {
    const items = workflows.filter(w => w.category === cat)
    if (items.length > 0) acc[cat] = items
    return acc
  }, {} as Record<string, any[]>)

  const handleDelete = async (id: string) => {
    await deleteWorkflow(id)
    setConfirmDelete(null)
    loadData()
  }

  const handleToggle = async (id: string, current: boolean) => {
    await toggleWorkflowActive(id, !current)
    loadData()
  }

  const handleAgencyToggle = async (workflowId: string, agencyId: string, current: boolean) => {
    await toggleWorkflowForAgency(workflowId, agencyId, !current)
    loadData()
  }

  const isAgencyActive = (workflow: any, agencyId: string) => {
    return workflow.agencies?.some((aw: any) => aw.agency.id === agencyId && aw.isActive)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-blue-600/20 flex items-center justify-center animate-pulse">
            <Zap className="w-8 h-8 text-blue-400" />
          </div>
          <p className="text-sm text-muted-foreground font-bold uppercase tracking-widest">Carregando Fluxos...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tight">Fluxos de Trabalho</h1>
          <p className="text-muted-foreground mt-1">
            {workflows.length} fluxos configurados · {workflows.filter(w => w.isActive).length} ativos
          </p>
        </div>
        <Link
          href="/workflows/new"
          className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold text-sm transition-all shadow-lg shadow-blue-600/30 hover:scale-105"
        >
          <Plus className="w-5 h-5" />
          Novo Fluxo
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: 'Total', value: workflows.length, icon: Zap, color: 'blue' },
          { label: 'Ativos', value: workflows.filter(w => w.isActive).length, icon: Power, color: 'emerald' },
          { label: 'Categorias', value: Object.keys(grouped).length, icon: BarChart3, color: 'violet' },
          { label: 'Empresas', value: agencies.length, icon: Building2, color: 'amber' },
        ].map(s => (
          <div key={s.label} className="glass rounded-2xl border border-white/5 p-5 flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl bg-${s.color}-500/10 flex items-center justify-center`}>
              <s.icon className={`w-6 h-6 text-${s.color}-400`} />
            </div>
            <div>
              <p className="text-2xl font-black">{s.value}</p>
              <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Workflow Categories */}
      {Object.keys(grouped).length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 glass rounded-3xl border border-dashed border-white/10">
          <div className="w-16 h-16 rounded-2xl bg-white/5 flex items-center justify-center mb-4">
            <Shuffle className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-black tracking-tight">Nenhum fluxo encontrado</h3>
          <p className="text-muted-foreground text-sm mt-1">Comece criando um novo fluxo clicando no botão acima.</p>
        </div>
      ) : (
        Object.entries(grouped).map(([category, items]) => (
          <div key={category} className="space-y-4">
            <h2 className="text-lg font-black tracking-tight flex items-center gap-2">
              {CATEGORY_LABELS[category] || category}
              <span className="text-xs font-bold text-muted-foreground bg-white/5 px-3 py-1 rounded-full">
                {items.length}
              </span>
            </h2>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {items.map((wf: any) => {
                const Icon = ICONS[wf.icon] || Zap
                return (
                  <div
                    key={wf.id}
                    className={`glass rounded-2xl border p-6 transition-all duration-300 group relative ${
                      wf.isActive 
                        ? 'border-white/10 hover:border-white/20' 
                        : 'border-white/5 opacity-50'
                    }`}
                  >
                    {/* ... rest of the card content ... */}
                    <div className="flex items-start gap-4 mb-4">
                      <div className={`w-14 h-14 rounded-2xl bg-${wf.color}-500/10 flex items-center justify-center shrink-0 shadow-lg`}>
                        <Icon className={`w-7 h-7 text-${wf.color}-400`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-base font-black tracking-tight truncate">{wf.name}</h3>
                          {wf.isSystem && (
                            <span className="text-[7px] font-black uppercase tracking-widest bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full">
                              Sistema
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">{wf.description}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 mb-4">
                      <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest bg-white/5 px-3 py-1 rounded-full">
                        {Array.isArray(wf.nodes) ? wf.nodes.length : 0} nós
                      </span>
                      <span className="text-[9px] font-bold text-muted-foreground uppercase tracking-widest bg-white/5 px-3 py-1 rounded-full">
                        {Array.isArray(wf.edges) ? wf.edges.length : 0} conexões
                      </span>
                      <span className={`text-[9px] font-bold uppercase tracking-widest px-3 py-1 rounded-full ${wf.isActive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                        {wf.isActive ? '● Ativo' : '○ Inativo'}
                      </span>
                    </div>

                    <div className="mb-4">
                      <button 
                        onClick={() => setExpandedAgency(expandedAgency === wf.id ? null : wf.id)}
                        className="flex items-center gap-2 text-[10px] font-bold text-muted-foreground uppercase tracking-widest hover:text-white transition-colors w-full"
                      >
                        {expandedAgency === wf.id ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                        <Building2 className="w-3 h-3" />
                        Empresas ({wf.agencies?.length || 0}/{agencies.length} ativadas)
                      </button>
                      
                      {expandedAgency === wf.id && (
                        <div className="mt-3 pl-5 space-y-2">
                          {agencies.map((ag: any) => {
                            const active = isAgencyActive(wf, ag.id)
                            return (
                              <button
                                key={ag.id}
                                onClick={() => handleAgencyToggle(wf.id, ag.id, active)}
                                className={`flex items-center gap-3 w-full px-4 py-2 rounded-xl text-left transition-all text-xs font-bold ${
                                  active 
                                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                                    : 'bg-white/3 text-muted-foreground border border-white/5 hover:border-white/10'
                                }`}
                              >
                                <div className={`w-5 h-5 rounded-md flex items-center justify-center ${active ? 'bg-emerald-500' : 'bg-white/10'}`}>
                                  {active && <Check className="w-3 h-3 text-white" />}
                                </div>
                                {ag.name}
                              </button>
                            )
                          })}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 border-t border-white/5 pt-4">
                      <Link
                        href={`/workflows/${wf.id}`}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 transition-all text-xs font-bold"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Visualizar
                      </Link>
                      <Link
                        href={`/workflows/${wf.id}/edit`}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 text-white hover:bg-white/10 transition-all text-xs font-bold"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Editar
                      </Link>
                      <button
                        onClick={() => handleToggle(wf.id, wf.isActive)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all text-xs font-bold ${
                          wf.isActive 
                            ? 'bg-amber-500/10 text-amber-400 hover:bg-amber-500/20' 
                            : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                        }`}
                      >
                        {wf.isActive ? <PowerOff className="w-3.5 h-3.5" /> : <Power className="w-3.5 h-3.5" />}
                        {wf.isActive ? 'Desativar' : 'Ativar'}
                      </button>
                      
                      {confirmDelete === wf.id ? (
                        <div className="flex items-center gap-2 ml-auto">
                          <span className="text-[10px] text-red-400 font-bold">Confirmar?</span>
                          <button onClick={() => handleDelete(wf.id)} className="p-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30">
                            <Check className="w-3 h-3" />
                          </button>
                          <button onClick={() => setConfirmDelete(null)} className="p-2 rounded-lg bg-white/5 text-white hover:bg-white/10">
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setConfirmDelete(wf.id)}
                          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all text-xs font-bold ml-auto"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ))
      )}
    </div>
  )
}
