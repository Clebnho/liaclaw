'use client'

import { useEffect, useState, useMemo, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import {
  ReactFlow, MiniMap, Controls, Background, Panel, Handle, Position, 
  useNodesState, useEdgesState,
  type Node, type Edge,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { 
  ArrowLeft, Zap, Clock, BarChart3, Home, UserPlus, Shuffle, Heart, 
  PenTool, Search, AlertTriangle, Flame, UserCheck, CalendarCheck,
  Play, GitBranch, CheckCircle, Building2, Power, PowerOff, Save,
  Maximize2, Minimize2, Check
} from 'lucide-react'
import { getWorkflowById, updateWorkflowNodes, toggleWorkflowActive, toggleWorkflowForAgency, getAgencies } from '../actions'

const ICONS: Record<string, any> = {
  FileWarning: AlertTriangle, Flame, UserCheck, CalendarCheck,
  CheckCircle
}

// ─── Custom Node: Trigger ───
const TriggerNode = ({ data, selected }: any) => (
  <div className={`px-6 py-4 rounded-2xl border-2 transition-all cursor-pointer min-w-[220px] backdrop-blur-xl
    border-emerald-500/40 bg-emerald-500/10 shadow-[0_0_30px_rgba(16,185,129,0.2)]
    ${selected ? 'ring-2 ring-emerald-400 ring-offset-4 ring-offset-[#0b0c10]' : ''}
  `}>
    <Handle type="source" position={Position.Right} className="w-3 h-3 bg-emerald-500 border-2 border-[#0b0c10]" />
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center shadow-lg">
        <Play className="w-5 h-5 text-white" />
      </div>
      <div>
        <p className="text-[11px] font-black uppercase text-emerald-400 tracking-wider">{data.label}</p>
        <p className="text-[8px] text-muted-foreground font-bold mt-0.5">{data.description}</p>
      </div>
    </div>
  </div>
)

// ─── Custom Node: Action ───
const ActionNode = ({ data, selected }: any) => (
  <div className={`px-6 py-4 rounded-2xl border-2 transition-all cursor-pointer min-w-[220px] backdrop-blur-xl
    border-blue-500/30 bg-blue-500/8 shadow-[0_0_20px_rgba(59,130,246,0.15)]
    ${selected ? 'ring-2 ring-blue-400 ring-offset-4 ring-offset-[#0b0c10]' : ''}
  `}>
    <Handle type="target" position={Position.Left} className="w-3 h-3 bg-blue-500 border-2 border-[#0b0c10]" />
    <Handle type="source" position={Position.Right} className="w-3 h-3 bg-blue-500 border-2 border-[#0b0c10]" />
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-lg">
        <Zap className="w-5 h-5 text-white" />
      </div>
      <div>
        <p className="text-[11px] font-black uppercase text-white tracking-wider">{data.label}</p>
        <p className="text-[8px] text-muted-foreground font-bold mt-0.5">{data.description}</p>
      </div>
    </div>
  </div>
)

// ─── Custom Node: Condition ───
const ConditionNode = ({ data, selected }: any) => (
  <div className={`px-6 py-4 rounded-2xl border-2 transition-all cursor-pointer min-w-[220px] backdrop-blur-xl
    border-amber-500/30 bg-amber-500/8 shadow-[0_0_20px_rgba(245,158,11,0.15)]
    ${selected ? 'ring-2 ring-amber-400 ring-offset-4 ring-offset-[#0b0c10]' : ''}
  `}>
    <Handle type="target" position={Position.Left} className="w-3 h-3 bg-amber-500 border-2 border-[#0b0c10]" />
    <Handle type="source" position={Position.Right} className="w-3 h-3 bg-amber-500 border-2 border-[#0b0c10]" />
    <Handle type="source" position={Position.Bottom} className="w-3 h-3 bg-amber-500 border-2 border-[#0b0c10]" />
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-xl bg-amber-600 flex items-center justify-center shadow-lg rotate-45">
        <GitBranch className="w-5 h-5 text-white -rotate-45" />
      </div>
      <div>
        <p className="text-[11px] font-black uppercase text-amber-400 tracking-wider">{data.label}</p>
        <p className="text-[8px] text-muted-foreground font-bold mt-0.5">{data.description}</p>
      </div>
    </div>
  </div>
)

// ─── Custom Node: Approval ───
const ApprovalNode = ({ data, selected }: any) => (
  <div className={`px-6 py-4 rounded-2xl border-2 transition-all cursor-pointer min-w-[220px] backdrop-blur-xl
    border-violet-500/40 bg-violet-500/10 shadow-[0_0_30px_rgba(139,92,246,0.2)]
    ${selected ? 'ring-2 ring-violet-400 ring-offset-4 ring-offset-[#0b0c10]' : ''}
  `}>
    <Handle type="target" position={Position.Left} className="w-3 h-3 bg-violet-500 border-2 border-[#0b0c10]" />
    <Handle type="source" position={Position.Right} className="w-3 h-3 bg-violet-500 border-2 border-[#0b0c10]" />
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 rounded-xl bg-violet-600 flex items-center justify-center shadow-lg">
        <UserCheck className="w-5 h-5 text-white" />
      </div>
      <div>
        <p className="text-[11px] font-black uppercase text-violet-400 tracking-wider">{data.label || 'Aprovação'}</p>
        <p className="text-[8px] text-muted-foreground font-bold mt-0.5">{data.description || 'Aguardar aprovação humana'}</p>
      </div>
    </div>
  </div>
)

const nodeTypes = {
  trigger: TriggerNode,
  action: ActionNode,
  condition: ConditionNode,
  approval: ApprovalNode,
}

export default function WorkflowDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [workflow, setWorkflow] = useState<any>(null)
  const [agencies, setAgencies] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [showAgencies, setShowAgencies] = useState(false)
  const [saving, setSaving] = useState(false)

  const [nodes, setNodes, onNodesChange] = useNodesState([] as Node[])
  const [edges, setEdges, onEdgesChange] = useEdgesState([] as Edge[])

  useEffect(() => {
    const load = async () => {
      const [wf, ags] = await Promise.all([
        getWorkflowById(params.id as string),
        getAgencies()
      ])
      if (wf) {
        setWorkflow(wf)
        setNodes((wf.nodes as any[]) || [])
        setEdges((wf.edges as any[]).map(e => ({ 
          ...e, 
          type: 'smoothstep',
          animated: true, 
          style: { stroke: e.label ? '#f59e0b' : '#3b82f6', strokeWidth: 2 },
          labelStyle: { fill: '#fff', fontWeight: 900, fontSize: 10 },
          labelBgStyle: { fill: '#1e293b', fillOpacity: 0.9 },
          labelBgPadding: [8, 4] as [number, number],
          labelBgBorderRadius: 6,
        })) || [])
      }
      setAgencies(ags)
      setLoading(false)
    }
    load()
  }, [params.id, setNodes, setEdges])

  const onConnect = useCallback(
    (params: any) => setEdges((eds) => {
      const newEdge = { 
        ...params, 
        id: `e-${Date.now()}`,
        type: 'smoothstep',
        animated: true, 
        style: { stroke: '#3b82f6', strokeWidth: 2 },
        labelStyle: { fill: '#fff', fontWeight: 900, fontSize: 10 },
        labelBgStyle: { fill: '#1e293b', fillOpacity: 0.9 },
        labelBgPadding: [8, 4] as [number, number],
        labelBgBorderRadius: 6,
      }
      return [...eds, newEdge] as Edge[]
    }),
    [setEdges]
  )

  const addNode = (type: 'trigger' | 'action' | 'condition' | 'approval') => {
    const newNode: Node = {
      id: `${type}-${Date.now()}`,
      type,
      position: { x: Math.random() * 400, y: Math.random() * 400 },
      data: { 
        label: type.charAt(0).toUpperCase() + type.slice(1), 
        description: 'Clique para editar' 
      },
    }
    setNodes((nds) => nds.concat(newNode))
  }

  const handleSave = async () => {
    setSaving(true)
    const plainNodes = nodes.map((n: Node) => ({ 
      id: n.id, type: n.type, position: n.position, data: n.data 
    }))
    const plainEdges = edges.map((e: Edge) => ({
      id: e.id, source: e.source, target: e.target, label: e.label, data: e.data
    }))
    await updateWorkflowNodes(workflow.id, plainNodes, plainEdges)
    setSaving(false)
  }

  const handleToggle = async () => {
    await toggleWorkflowActive(workflow.id, !workflow.isActive)
    setWorkflow({ ...workflow, isActive: !workflow.isActive })
  }

  const handleAgencyToggle = async (agencyId: string, current: boolean) => {
    await toggleWorkflowForAgency(workflow.id, agencyId, !current)
    const wf = await getWorkflowById(workflow.id)
    setWorkflow(wf)
  }

  if (loading) return <div className="min-h-screen flex items-center justify-center animate-pulse text-muted-foreground font-bold text-sm tracking-widest uppercase">Carregando fluxo...</div>
  if (!workflow) return <div className="min-h-screen flex items-center justify-center text-red-400 font-bold">Fluxo não encontrado</div>

  const Icon = ICONS[workflow.icon] || Zap

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => router.push('/workflows')} className="p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-all text-white"><ArrowLeft className="w-5 h-5" /></button>
          <div className={`w-14 h-14 rounded-2xl bg-${workflow.color}-500/10 flex items-center justify-center shadow-lg`}><Icon className={`w-7 h-7 text-${workflow.color}-400`} /></div>
          <div>
            <h1 className="text-2xl font-black tracking-tight">{workflow.name}</h1>
            <p className="text-sm text-muted-foreground">{workflow.description}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setShowAgencies(!showAgencies)} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 transition-all text-sm font-bold"><Building2 className="w-4 h-4" />Empresas ({workflow.agencies?.length || 0})</button>
          <button onClick={handleToggle} className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition-all text-sm font-bold ${workflow.isActive ? 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20' : 'bg-red-500/10 text-red-400 hover:bg-red-500/20'}`}>{workflow.isActive ? <Power className="w-4 h-4" /> : <PowerOff className="w-4 h-4" />}{workflow.isActive ? 'Ativo' : 'Inativo'}</button>
          <button onClick={handleSave} disabled={saving} className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-sm transition-all shadow-lg shadow-blue-600/30 disabled:opacity-50"><Save className="w-4 h-4" />{saving ? 'Salvando...' : 'Salvar Fluxo'}</button>
        </div>
      </div>

      {showAgencies && (
        <div className="glass rounded-2xl border border-white/10 p-6">
          <h3 className="text-sm font-black uppercase tracking-widest text-muted-foreground mb-4">Ativar/Desativar para Empresas</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {agencies.map((ag: any) => {
              const active = workflow?.agencies?.some((aw: any) => aw.agency.id === ag.id && aw.isActive)
              return (
                <button key={ag.id} onClick={() => handleAgencyToggle(ag.id, active)} className={`flex items-center gap-3 p-4 rounded-xl transition-all text-sm font-bold ${active ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-white/3 text-muted-foreground border border-white/5 hover:border-white/10'}`}>
                  <div className={`w-6 h-6 rounded-lg flex items-center justify-center ${active ? 'bg-emerald-500' : 'bg-white/10'}`}>{active && <Check className="w-3.5 h-3.5 text-white" />}</div>{ag.name}
                </button>
              )
            })}
          </div>
        </div>
      )}

      <div className={`bg-black/20 border border-white/5 overflow-hidden relative transition-all duration-500 ${isFullscreen ? 'fixed inset-0 z-9999 bg-[#0b0c10] rounded-none' : 'h-[650px] w-full rounded-3xl'}`}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          fitView
          colorMode="dark"
        >
          <Background color="#1e293b" variant={"dots" as any} gap={30} size={1} />
          <Controls />
          <MiniMap />

          {/* Side Tool Panel */}
          <Panel position="top-left" className="bg-black/80 backdrop-blur-xl border border-white/10 p-4 rounded-2xl flex flex-col gap-3 m-4 shadow-2xl mt-20">
            <p className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-2">Adicionar Componente</p>
            <button onClick={() => addNode('trigger')} className="flex items-center gap-3 px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20 transition-all font-bold text-xs"><Play className="w-4 h-4" />Trigger (Gatilho)</button>
            <button onClick={() => addNode('action')} className="flex items-center gap-3 px-4 py-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 hover:bg-blue-500/20 transition-all font-bold text-xs"><Zap className="w-4 h-4" />Action (Ação)</button>
            <button onClick={() => addNode('condition')} className="flex items-center gap-3 px-4 py-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 hover:bg-amber-500/20 transition-all font-bold text-xs"><GitBranch className="w-4 h-4" />Condition (Decisão)</button>
            <button onClick={() => addNode('approval')} className="flex items-center gap-3 px-4 py-3 rounded-xl bg-violet-500/10 border border-violet-500/20 text-violet-400 hover:bg-violet-500/20 transition-all font-bold text-xs"><UserCheck className="w-4 h-4" />Approval (Aprovação)</button>
          </Panel>

          <Panel position="top-right" className="flex items-center gap-2 m-4">
            <button onClick={() => setIsFullscreen(!isFullscreen)} className="p-3 bg-black/80 backdrop-blur-md border border-white/10 rounded-xl transition-all text-white hover:bg-white/10 shadow-xl">{isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}</button>
          </Panel>

          <Panel position="bottom-center" className="bg-blue-600/10 backdrop-blur-md border border-blue-500/20 px-6 py-2 rounded-full mb-4 shadow-xl"><span className="text-[9px] font-black text-blue-400 uppercase tracking-widest">Selecione um elemento e aperte Backspace para deletar</span></Panel>
        </ReactFlow>
      </div>
    </div>
  )
}
