'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { 
  Zap, ArrowLeft, Save, Sparkles, UserCheck, CalendarCheck, 
  Clock, BarChart3, Home, UserPlus, Shuffle, Heart, 
  PenTool, Search, AlertTriangle, Flame 
} from 'lucide-react'
import { createWorkflow } from '../actions'
import Link from 'next/link'

const CATEGORIES = [
  { id: 'LEAD_MANAGEMENT', label: '🎯 Gestão de Leads', description: 'Atração, qualificação e nutrição de leads.' },
  { id: 'SALES', label: '💰 Vendas', description: 'Fechamento, visitas e negociações.' },
  { id: 'OPERATIONS', label: '⚙️ Operações', description: 'Gestão interna, contratos e onboarding.' },
  { id: 'MARKETING', label: '📢 Marketing', description: 'Criação de conteúdo e redes sociais.' },
  { id: 'POST_SALE', label: '💝 Pós-Venda', description: 'Fidelização e pesquisas.' },
  { id: 'ANALYTICS', label: '📊 Análises', description: 'Relatórios e inteligência de mercado.' },
]

const ICONS = [
  { id: 'Zap', icon: Zap },
  { id: 'UserCheck', icon: UserCheck },
  { id: 'CalendarCheck', icon: CalendarCheck },
  { id: 'Clock', icon: Clock },
  { id: 'BarChart3', icon: BarChart3 },
  { id: 'Home', icon: Home },
  { id: 'UserPlus', icon: UserPlus },
  { id: 'Shuffle', icon: Shuffle },
  { id: 'Heart', icon: Heart },
  { id: 'PenTool', icon: PenTool },
  { id: 'Search', icon: Search },
  { id: 'AlertTriangle', icon: AlertTriangle },
  { id: 'Flame', icon: Flame },
]

const COLORS = [
  { id: 'blue', class: 'bg-blue-500' },
  { id: 'emerald', class: 'bg-emerald-500' },
  { id: 'amber', class: 'bg-amber-500' },
  { id: 'violet', class: 'bg-violet-500' },
  { id: 'rose', class: 'bg-rose-500' },
  { id: 'cyan', class: 'bg-cyan-500' },
  { id: 'orange', class: 'bg-orange-500' },
  { id: 'pink', class: 'bg-pink-500' },
]

export default function NewWorkflowPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'LEAD_MANAGEMENT',
    icon: 'Zap',
    color: 'blue'
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const workflow = await createWorkflow({
        ...formData,
        nodes: [
          { 
            id: 'trigger-1', 
            type: 'trigger', 
            position: { x: 0, y: 0 }, 
            data: { label: 'Início', description: 'Configure o gatilho' } 
          }
        ],
        edges: []
      })
      router.push(`/workflows/${workflow.id}`)
    } catch (error) {
      console.error(error)
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto py-12 px-6">
      <div className="flex items-center gap-4 mb-8">
        <Link 
          href="/workflows" 
          className="p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-all text-white"
        >
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div>
          <h1 className="text-3xl font-black tracking-tight flex items-center gap-3">
            <Sparkles className="w-8 h-8 text-blue-400" />
            Novo Fluxo de Trabalho
          </h1>
          <p className="text-muted-foreground mt-1">Defina as bases da sua nova automação inteligente.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="glass rounded-3xl border border-white/5 p-8 space-y-8 shadow-2xl">
          {/* Nome e Descrição */}
          <div className="grid grid-cols-1 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">
                Nome do Fluxo
              </label>
              <input
                required
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
                placeholder="Ex: Qualificação de Leads Quentes"
                className="w-full bg-black/40 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all font-bold placeholder:text-white/20"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">
                Descrição Breve
              </label>
              <textarea
                required
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
                placeholder="O que este fluxo resolve?"
                rows={3}
                className="w-full bg-black/40 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all font-bold placeholder:text-white/20 resize-none"
              />
            </div>
          </div>

          {/* Categoria */}
          <div className="space-y-4">
            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">
              Categoria Principal
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {CATEGORIES.map(cat => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setFormData({ ...formData, category: cat.id })}
                  className={`flex flex-col text-left p-4 rounded-2xl border transition-all ${
                    formData.category === cat.id
                      ? 'bg-blue-600/20 border-blue-500 shadow-lg shadow-blue-500/20'
                      : 'bg-white/5 border-white/5 hover:border-white/20'
                  }`}
                >
                  <span className="font-black text-sm mb-1">{cat.label}</span>
                  <span className="text-[10px] text-muted-foreground leading-tight">{cat.description}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Ícone */}
            <div className="space-y-4">
              <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">
                Ícone Visual
              </label>
              <div className="grid grid-cols-5 gap-2">
                {ICONS.map(i => (
                  <button
                    key={i.id}
                    type="button"
                    onClick={() => setFormData({ ...formData, icon: i.id })}
                    className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all border ${
                      formData.icon === i.id
                        ? 'bg-blue-600 border-blue-400 text-white shadow-lg'
                        : 'bg-white/5 border-white/5 text-muted-foreground hover:text-white'
                    }`}
                  >
                    <i.icon className="w-5 h-5" />
                  </button>
                ))}
              </div>
            </div>

            {/* Cor */}
            <div className="space-y-4">
              <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">
                Cor de Destaque
              </label>
              <div className="grid grid-cols-4 gap-3">
                {COLORS.map(c => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setFormData({ ...formData, color: c.id })}
                    className={`h-10 rounded-xl transition-all border-2 ${c.class} ${
                      formData.color === c.id
                        ? 'border-white scale-110 shadow-xl'
                        : 'border-transparent opacity-40 hover:opacity-100'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-3xl py-6 font-black text-lg tracking-widest uppercase transition-all shadow-2xl shadow-blue-600/40 hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-3"
        >
          {loading ? (
            <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Save className="w-6 h-6" />
          )}
          {loading ? 'Criando Fluxo...' : 'Criar e Ir para o Diagrama'}
        </button>
      </form>
    </div>
  )
}
