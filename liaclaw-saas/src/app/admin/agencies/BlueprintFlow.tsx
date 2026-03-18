'use client'

import React, { useMemo, useCallback } from 'react'
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Panel,
  Handle,
  Position,
  NodeProps,
  Edge,
  Node,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { Share2, Bot, PenTool, Users, Activity, Zap, BrainCircuit, Check, Terminal, Wand2, Maximize2, Minimize2 } from 'lucide-react'
import { useState, useEffect } from 'react'

// --- Custom Node Components ---

const BlueprintNode = ({ data, selected, id }: any) => {
  const { label, subLabel, icon: Icon, active, color, onClick } = data
  const isMaster = id === 'master'
  
  if (isMaster) {
    return (
      <div 
        onClick={onClick}
        className={`
          w-[200px] h-[200px] rounded-full border-2 transition-all duration-700 backdrop-blur-2xl cursor-pointer
          flex flex-col items-center justify-center gap-3 text-center relative
          border-purple-500/50 bg-purple-500/10 shadow-[0_0_100px_rgba(139,92,246,0.4)]
          ${selected ? 'ring-4 ring-blue-500 ring-offset-8 ring-offset-[#0b0c10]' : ''}
          hover:scale-105
        `}
      >
        <Handle type="target" position={Position.Top} className="opacity-0" />
        <Handle type="target" position={Position.Bottom} className="opacity-0" />
        <Handle type="target" position={Position.Left} className="opacity-0" />
        <Handle type="target" position={Position.Right} className="opacity-0" />
        <div className="w-16 h-16 rounded-full bg-purple-600 flex items-center justify-center shadow-2xl animate-pulse">
          <Icon className="w-8 h-8 text-white" />
        </div>
        <p className="text-[11px] font-black uppercase text-white tracking-widest leading-tight">{label}</p>
        <p className="text-[8px] text-purple-300/60 font-bold uppercase tracking-widest">{subLabel}</p>
        <Handle type="source" position={Position.Top} className="opacity-0" />
        <Handle type="source" position={Position.Bottom} className="opacity-0" />
        <Handle type="source" position={Position.Left} className="opacity-0" />
        <Handle type="source" position={Position.Right} className="opacity-0" />
      </div>
    )
  }

  return (
    <div 
      onClick={onClick}
      className={`
        px-4 py-3 rounded-2xl border transition-all duration-500 backdrop-blur-xl cursor-pointer
        flex items-center gap-3 w-[220px] relative
        ${active 
          ? `border-${color}-500/30 bg-${color}-500/8 shadow-[0_0_25px_rgba(0,0,0,0.4)]` 
          : 'border-white/5 bg-white/3 opacity-40'
        }
        ${selected ? 'ring-2 ring-blue-500 ring-offset-4 ring-offset-[#0b0c10]' : ''}
        hover:scale-105 active:scale-95
      `}
    >
      <Handle type="target" position={Position.Top} className="opacity-0" />
      <Handle type="target" position={Position.Bottom} className="opacity-0" />
      <Handle type="target" position={Position.Left} className="opacity-0" />
      <Handle type="target" position={Position.Right} className="opacity-0" />
      <div className={`w-10 h-10 rounded-xl shrink-0 flex items-center justify-center shadow-lg ${active ? `bg-${color}-600` : 'bg-white/10'}`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[10px] font-black uppercase text-white tracking-wider leading-none mb-0.5 truncate">{label}</p>
        <div className="flex items-center gap-1.5">
          {active && <div className="w-1 h-1 rounded-full bg-emerald-400 animate-pulse" />}
          <p className="text-[7px] text-muted-foreground font-bold uppercase tracking-widest truncate">{subLabel}</p>
        </div>
      </div>
      {active && (
        <div className="absolute -top-1.5 -right-1.5 bg-emerald-500 rounded-full p-1 border-2 border-[#0b0c10]">
          <Check className="w-2 h-2 text-white" />
        </div>
      )}
      <Handle type="source" position={Position.Top} className="opacity-0" />
      <Handle type="source" position={Position.Bottom} className="opacity-0" />
      <Handle type="source" position={Position.Left} className="opacity-0" />
      <Handle type="source" position={Position.Right} className="opacity-0" />
    </div>
  )
}

const ResourceNode = ({ data, selected }: any) => {
  const { name, active, type, onClick } = data
  const isTool = type === 'tool'
  const colorClass = isTool ? 'blue' : 'orange'
  const Icon = isTool ? Zap : BrainCircuit

  return (
    <div 
      onClick={onClick}
      className={`
        p-3 rounded-xl border transition-all duration-300 flex items-center gap-3 cursor-pointer w-[160px] backdrop-blur-xl
        ${active 
          ? `bg-${colorClass}-600/10 border-${colorClass}-500/20 shadow-lg` 
          : 'bg-black/40 border-white/5 opacity-50 hover:opacity-100'
        }
        ${selected ? 'ring-2 ring-blue-400 ring-offset-2 ring-offset-[#0b0c10]' : ''}
      `}
    >
      <Handle type="target" position={Position.Top} className="opacity-0" />
      <Handle type="target" position={Position.Bottom} className="opacity-0" />
      <Handle type="target" position={Position.Left} className="opacity-0" />
      <Handle type="target" position={Position.Right} className="opacity-0" />
      <div className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center ${active ? `bg-${colorClass}-600 text-white` : 'bg-white/5 text-muted-foreground'}`}>
        <Icon className="w-4 h-4" />
      </div>
      <div className="flex-1 min-w-0">
        <p className={`text-[9px] font-bold uppercase tracking-wider truncate ${active ? 'text-white' : 'text-muted-foreground'}`}>{name}</p>
        <p className="text-[7px] text-muted-foreground/40 font-bold uppercase">{isTool ? 'Tool' : 'Skill'}</p>
      </div>
    </div>
  )
}

const nodeTypes: any = {
  blueprintNode: BlueprintNode,
  resourceNode: ResourceNode,
}

const initialEdges: Edge[] = []

export default function BlueprintFlow({ 
  agency, 
  resources, 
  onToggleResource, 
  onTogglePerm,
  hiddenTypes = [],
  onEditAgent
}: { 
  agency: any, 
  resources: any, 
  onToggleResource: (agencyId: string, resourceId: string, type: string, active: boolean) => void, 
  onTogglePerm: (agencyId: string, perms: any) => void,
  hiddenTypes?: string[],
  onEditAgent?: (agent: any) => void
}) {
  const [isFullscreen, setIsFullscreen] = useState(false)
  const perms = agency.permissions || {}
  const flowNodeTypes = useMemo(() => nodeTypes, [])

  // Handle Escape key to exit fullscreen
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsFullscreen(false)
    }
    window.addEventListener('keydown', handleEsc)
    return () => window.removeEventListener('keydown', handleEsc)
  }, [])
  
  const isToolAllowed = useCallback((toolId: string) => 
    agency.allowedTools?.some((t: any) => t.id === toolId), 
  [agency.allowedTools])

  const isPluginAllowed = useCallback((pluginId: string) => 
    agency.allowedPlugins?.some((p: any) => p.id === pluginId), 
  [agency.allowedPlugins])

  const isSkillAllowed = useCallback((skillId: string) => 
    agency.agencySkills?.some((s: any) => s.skillId === skillId), 
  [agency.agencySkills])

  const togglePermGroup = useCallback((keys: string[]) => {
    const anyDisabled = keys.some(k => !perms[k])
    const update: any = {}
    keys.forEach(k => update[k] = anyDisabled)
    onTogglePerm(agency.id, update)
  }, [perms, agency.id, onTogglePerm])

  const nodes = useMemo(() => {
    const n: Node[] = []
    const e: Edge[] = []

    // ─── Tamanhos dos nós (para calcular raio mínimo) ───
    const MASTER_SIZE = 200
    const AGENT_W = 230    // width of agent node + gap
    const SUB_W = 230      // width of sub-agent node + gap  
    const RES_W = 180      // width of resource node + gap
    const GAP = 60         // espaço mínimo entre nós

    // ─── Helper: calcula raio mínimo para N nós de largura W ───
    const minRadius = (count: number, nodeWidth: number) => {
      if (count <= 0) return 0
      if (count === 1) return nodeWidth * 2
      // Circunferência = 2πR >= count * (nodeWidth + gap)
      return Math.max(((count * (nodeWidth + GAP)) / (2 * Math.PI)), nodeWidth * 2)
    }

    const START_ANGLE = -Math.PI / 2

    // ─── Contagens ───
    const agents = agency.agents || []
    const agentCount = agents.length || 1

    let totalSubs = 0
    agents.forEach((a: any) => { totalSubs += (a.subAgents || []).length })

    const tools = resources.tools || []
    const plugins = resources.plugins || []
    const skills = resources.skills || []
    const totalRes = tools.length + plugins.length + skills.length

    // ─── Raios dinâmicos (sempre crescentes, sem sobreposição) ───
    const R1 = Math.max(minRadius(agentCount, AGENT_W), 400)
    const R2 = Math.max(minRadius(totalSubs, SUB_W), R1 + 350)
    const R3 = Math.max(minRadius(totalRes, RES_W), R2 + 300)

    // ═══════════════════════════════════════════
    // CENTRO: Orquestrador Master
    // ═══════════════════════════════════════════
    n.push({
      id: 'master',
      type: 'blueprintNode',
      position: { x: -MASTER_SIZE / 2, y: -MASTER_SIZE / 2 },
      data: {
        label: 'Orquestrador Master',
        subLabel: 'Cérebro Central da Agência',
        icon: Share2,
        active: perms.canCreateAgents,
        color: 'purple',
        onClick: () => togglePermGroup(['canViewAgents', 'canCreateAgents', 'canEditAgents', 'canDeleteAgents'])
      }
    })

    // ═══════════════════════════════════════════
    // CAMADA 1: Agentes
    // ═══════════════════════════════════════════
    const agentStep = (2 * Math.PI) / agentCount

    agents.forEach((agent: any, idx: number) => {
      const angle = START_ANGLE + idx * agentStep
      const agentId = `agent-${agent.id}`

      n.push({
        id: agentId,
        type: 'blueprintNode',
        position: { 
          x: Math.cos(angle) * R1 - AGENT_W / 2, 
          y: Math.sin(angle) * R1 - 25
        },
        data: {
          label: agent.name || 'Agente Sem Nome',
          subLabel: agent.role || agent.type || 'Custom Agent',
          icon: Bot,
          active: agent.isActive !== false,
          color: 'blue',
          onClick: () => onEditAgent?.(agent)
        }
      })

      e.push({ 
        id: `e-master-${agentId}`, 
        source: 'master', 
        target: agentId, 
        animated: true, 
        style: { stroke: '#8b5cf6', strokeWidth: 2 } 
      })

      // ═══════════════════════════════════════════
      // CAMADA 2: Sub-Agentes
      // ═══════════════════════════════════════════
      if (!hiddenTypes.includes('subagents')) {
        const subAgents = agent.subAgents || []
        const subCount = subAgents.length

        if (subCount > 0) {
          // Distribui os sub-agentes num arco de ~60% do setor do seu agente
          const sectorArc = agentStep * 0.6
          const subSpacing = subCount === 1 ? 0 : sectorArc / (subCount - 1)
          const subStart = angle - sectorArc / 2

          subAgents.forEach((sub: any, sIdx: number) => {
            const subAngle = subCount === 1 ? angle : subStart + sIdx * subSpacing
            const subId = `sub-${sub.id}`

            n.push({
              id: subId,
              type: 'blueprintNode',
              position: { 
                x: Math.cos(subAngle) * R2 - SUB_W / 2, 
                y: Math.sin(subAngle) * R2 - 25
              },
              data: {
                label: sub.name,
                subLabel: 'Sub-Módulo',
                icon: Zap,
                active: sub.isActive !== false,
                color: 'emerald',
                onClick: () => onEditAgent?.(sub)
              }
            })

            e.push({ 
              id: `e-${agentId}-${subId}`, 
              source: agentId, 
              target: subId, 
              animated: true, 
              style: { stroke: '#10b981', strokeWidth: 2 } 
            })

            if (!hiddenTypes.includes('resources')) {
              (sub.skills || []).forEach((skill: any) => {
                e.push({
                  id: `e-${subId}-skill-${skill.id}`,
                  source: subId,
                  target: `skill-${skill.id}`,
                  animated: false,
                  style: { stroke: '#f97316', strokeDasharray: '5,5', opacity: 0.4 }
                })
              })
            }
          })
        }
      }
    })

    // ═══════════════════════════════════════════
    // CAMADA 3: Recursos (uniformes no anel externo)
    // ═══════════════════════════════════════════
    if (!hiddenTypes.includes('resources') && totalRes > 0) {
      const resStep = (2 * Math.PI) / totalRes
      let resIdx = 0

      const placeResource = (id: string, name: string, active: boolean, type: string, toggleFn: () => void) => {
        const angle = START_ANGLE + resIdx * resStep
        n.push({
          id,
          type: 'resourceNode',
          position: { 
            x: Math.cos(angle) * R3 - RES_W / 2, 
            y: Math.sin(angle) * R3 - 20
          },
          data: { name, active, type, onClick: toggleFn }
        })
        resIdx++
      }

      tools.forEach((tool: any) => {
        placeResource(`tool-${tool.id}`, tool.name, isToolAllowed(tool.id), 'tool', 
          () => onToggleResource(agency.id, tool.id, 'tool', isToolAllowed(tool.id)))
      })

      plugins.forEach((plugin: any) => {
        placeResource(`plugin-${plugin.id}`, plugin.name, isPluginAllowed(plugin.id), 'plugin',
          () => onToggleResource(agency.id, plugin.id, 'plugin', isPluginAllowed(plugin.id)))
      })

      skills.forEach((skill: any) => {
        placeResource(`skill-${skill.id}`, skill.name, isSkillAllowed(skill.id), 'skill',
          () => onToggleResource(agency.id, skill.id, 'skill', isSkillAllowed(skill.id)))
      })
    }

    return { nodes: n, edges: e }
  }, [perms, resources, isToolAllowed, isPluginAllowed, isSkillAllowed, togglePermGroup, onToggleResource, agency, hiddenTypes, onEditAgent])

  const { nodes: flowNodes, edges: flowEdges } = nodes

  return (
    <div 
      className={`
        bg-black/20 border border-white/5 overflow-hidden relative group/flow transition-all duration-500
        ${isFullscreen 
          ? 'fixed inset-0 z-[9999] bg-[#0b0c10] rounded-none' 
          : 'h-[700px] w-full rounded-4xl'
        }
      `}
    >
      <ReactFlow
        nodes={flowNodes}
        edges={flowEdges.map(edge => ({ ...edge, type: 'simplebezier', animated: true }))}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.15 }}
        colorMode="dark"
        minZoom={0.05}
        maxZoom={2.5}
      >
        <Background color="#1e293b" variant={"dots" as any} gap={40} size={1} />
        <Controls className="bg-black/80! border-white/10! fill-white!" />
        <MiniMap 
          className="bg-black/60! border-white/10! rounded-xl!" 
          nodeColor={(node: any) => {
            if (node.id === 'master') return '#8b5cf6'
            if (node.id?.startsWith('agent-')) return '#3b82f6'
            if (node.id?.startsWith('sub-')) return '#10b981'
            if (node.data?.active) return '#f97316'
            return '#1e293b'
          }}
          maskColor="rgba(0, 0, 0, 0.4)"
        />
        
        {/* Header Panel */}
        <Panel position="top-right" className="bg-black/60 backdrop-blur-md border border-white/10 p-4 rounded-2xl flex items-center gap-4">
            <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                    <span className="text-[10px] font-black text-white uppercase tracking-widest">IA Intelligence Blueprint</span>
                </div>
                <div className="text-[8px] text-muted-foreground uppercase font-bold text-center">v3.1 — Hierarquia Radial</div>
            </div>
            
            <button 
                onClick={() => setIsFullscreen(!isFullscreen)}
                className="p-3 bg-white/5 hover:bg-white/10 rounded-xl transition-all border border-white/10 text-white"
                title={isFullscreen ? "Sair da Tela Cheia (ESC)" : "Tela Cheia"}
            >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
        </Panel>

        {/* Legend Panel */}
        <Panel position="top-left" className="bg-black/60 backdrop-blur-md border border-white/10 p-4 rounded-2xl">
            <div className="text-[9px] font-black text-muted-foreground uppercase tracking-widest mb-3">Camadas de Hierarquia</div>
            <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-purple-600 shadow-[0_0_8px_rgba(139,92,246,0.5)]" />
                    <span className="text-[10px] text-white font-bold">Centro — Orquestrador</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-blue-600 shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
                    <span className="text-[10px] text-white font-bold">Anel 1 — Agentes</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-emerald-600 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                    <span className="text-[10px] text-white font-bold">Anel 2 — Sub-Agentes</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.5)]" />
                    <span className="text-[10px] text-white font-bold">Anel 3 — Tools & Skills</span>
                </div>
            </div>
        </Panel>

        {/* Footer */}
        <Panel position="bottom-center" className="bg-blue-600/10 backdrop-blur-md border border-blue-500/20 px-6 py-2 rounded-full mb-4">
            <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest">Seleção Dinâmica · Clique nos nós para editar ou ativar</span>
        </Panel>
      </ReactFlow>
    </div>
  )
}

