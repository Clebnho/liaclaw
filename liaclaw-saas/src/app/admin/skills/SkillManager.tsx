'use client'

import { useState, useTransition } from 'react'
import { Plus, BrainCircuit, History, Save, Trash2, ChevronRight, ChevronDown, CheckCircle2 } from 'lucide-react'
import { createSkill, createSkillVersion, deleteSkill } from './actions'

export default function SkillManager({ initialSkills }: { initialSkills: any[] }) {
    const [skills, setSkills] = useState(initialSkills)
    const [isPending, startTransition] = useTransition()
    const [expandedSkillId, setExpandedSkillId] = useState<string | null>(null)
    
    // Form states
    const [newSkill, setNewSkill] = useState({ name: '', description: '' })
    const [newVersion, setNewVersion] = useState({ version: '', prompt: '' })

    const handleCreateSkill = async () => {
        if (!newSkill.name) return
        startTransition(async () => {
            const skill = await createSkill(newSkill)
            setSkills([...skills, { ...skill, versions: [] }])
            setNewSkill({ name: '', description: '' })
        })
    }

    const handleCreateVersion = async (skillId: string) => {
        if (!newVersion.version || !newVersion.prompt) return
        startTransition(async () => {
            const version = await createSkillVersion(skillId, newVersion)
            setSkills(skills.map(s => 
                s.id === skillId ? { ...s, versions: [...s.versions, version] } : s
            ))
            setNewVersion({ version: '', prompt: '' })
        })
    }

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex justify-between items-end">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight mb-2">Biblioteca de Skills</h2>
                    <p className="text-muted-foreground">Defina habilidades globais e gerencie suas versões de inteligência.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Create New Skill Section */}
                <div className="glass-card rounded-3xl p-6 h-fit space-y-6">
                    <div className="flex items-center gap-2 text-blue-400 font-bold">
                        <Plus className="w-5 h-5" />
                        <h3>Nova Skill Global</h3>
                    </div>
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-xs text-muted-foreground uppercase font-bold tracking-widest">Nome da Skill</label>
                            <input 
                                value={newSkill.name}
                                onChange={e => setNewSkill({ ...newSkill, name: e.target.value })}
                                placeholder="ex: Especialista Imobiliário"
                                className="w-full bg-black/20 border border-white/5 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500/40 outline-none transition-all font-medium"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs text-muted-foreground uppercase font-bold tracking-widest">Descrição</label>
                            <textarea 
                                value={newSkill.description}
                                onChange={e => setNewSkill({ ...newSkill, description: e.target.value })}
                                placeholder="Descreva o que esta skill faz..."
                                className="w-full bg-black/20 border border-white/5 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-blue-500/40 outline-none transition-all font-medium min-h-[100px]"
                            />
                        </div>
                        <button 
                            onClick={handleCreateSkill}
                            disabled={isPending || !newSkill.name}
                            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2"
                        >
                            <Save className="w-4 h-4" />
                            Salvar Skill
                        </button>
                    </div>
                </div>

                {/* Skill List Section */}
                <div className="lg:col-span-2 space-y-4">
                    {skills.map((skill) => (
                        <div key={skill.id} className="glass-card rounded-3xl overflow-hidden border border-white/5 hover:border-white/10 transition-all">
                            <div 
                                className="p-6 flex items-center gap-4 cursor-pointer"
                                onClick={() => setExpandedSkillId(expandedSkillId === skill.id ? null : skill.id)}
                            >
                                <div className="w-12 h-12 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-400 border border-purple-500/20">
                                    <BrainCircuit className="w-6 h-6" />
                                </div>
                                <div className="flex-1">
                                    <h4 className="font-bold text-lg">{skill.name}</h4>
                                    <p className="text-sm text-muted-foreground line-clamp-1">{skill.description}</p>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="text-right">
                                        <div className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Versões</div>
                                        <div className="font-black text-purple-400">{skill.versions.length}</div>
                                    </div>
                                    {expandedSkillId === skill.id ? <ChevronDown className="w-5 h-5 text-muted-foreground" /> : <ChevronRight className="w-5 h-5 text-muted-foreground" />}
                                </div>
                            </div>

                            {expandedSkillId === skill.id && (
                                <div className="px-6 pb-6 pt-2 border-t border-white/5 space-y-6 animate-in slide-in-from-top-2 duration-300">
                                    {/* Versions List */}
                                    <div className="space-y-3">
                                        <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">
                                            <History className="w-3.5 h-3.5" />
                                            Histórico de Versões
                                        </div>
                                        {skill.versions.length === 0 ? (
                                            <p className="text-xs text-muted-foreground italic p-4 bg-white/2 rounded-2xl border border-dashed border-white/5">Nenhuma versão cadastrada ainda.</p>
                                        ) : skill.versions.map((v: any) => (
                                            <div key={v.id} className="group flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5 hover:border-purple-500/30 transition-all">
                                                <div className="flex items-center gap-3">
                                                    <div className="bg-purple-500/20 text-purple-400 px-2.5 py-1 rounded-lg text-xs font-black font-mono">
                                                        v{v.version}
                                                    </div>
                                                    <div className="text-xs text-muted-foreground font-medium">
                                                        {new Date(v.createdAt).toLocaleDateString()}
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button className="text-[10px] font-bold uppercase text-blue-400 hover:underline">Ver Prompt</button>
                                                    <button className="text-red-400 hover:text-red-300">
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Create New Version Form */}
                                    <div className="p-6 bg-purple-500/5 rounded-3xl border border-purple-500/20 space-y-4">
                                        <div className="font-bold text-purple-300 flex items-center gap-2">
                                            <Plus className="w-4 h-4" />
                                            Criar Nova Versão (Hot-Swap)
                                        </div>
                                        <div className="grid grid-cols-4 gap-4">
                                            <div className="col-span-1 space-y-2">
                                                <label className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Tag/Versão</label>
                                                <input 
                                                    value={newVersion.version}
                                                    onChange={e => setNewVersion({ ...newVersion, version: e.target.value })}
                                                    placeholder="1.0.0"
                                                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-xs outline-none focus:border-purple-500/50 font-mono"
                                                />
                                            </div>
                                            <div className="col-span-3 space-y-2">
                                                <label className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">Prompt de Instrução (System Prompt)</label>
                                                <textarea 
                                                    value={newVersion.prompt}
                                                    onChange={e => setNewVersion({ ...newVersion, prompt: e.target.value })}
                                                    placeholder="Defina as instruções de IA para esta versão..."
                                                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-xs outline-none focus:border-purple-500/50 font-medium min-h-[150px] custom-scrollbar"
                                                />
                                            </div>
                                        </div>
                                        <div className="flex justify-end">
                                            <button 
                                                onClick={() => handleCreateVersion(skill.id)}
                                                disabled={isPending || !newVersion.version || !newVersion.prompt}
                                                className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white text-xs font-bold py-2.5 px-6 rounded-xl transition-all shadow-lg shadow-purple-500/20 flex items-center gap-2"
                                            >
                                                <Plus className="w-4 h-4" />
                                                Publicar Versão
                                            </button>
                                        </div>
                                    </div>
                                    
                                    <div className="flex justify-end pt-2">
                                        <button 
                                            onClick={() => startTransition(async () => {
                                                await deleteSkill(skill.id)
                                                setSkills(skills.filter(s => s.id !== skill.id))
                                            })}
                                            className="text-red-500/50 hover:text-red-500 transition-colors text-xs font-bold flex items-center gap-1.5"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                            Excluir Skill Permanentemente
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}

                    {skills.length === 0 && (
                        <div className="h-64 flex flex-col items-center justify-center text-center space-y-4 border-2 border-dashed border-white/5 rounded-3xl">
                            <BrainCircuit className="w-12 h-12 text-muted-foreground opacity-20" />
                            <p className="text-muted-foreground">Nenhuma skill global cadastrada.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
