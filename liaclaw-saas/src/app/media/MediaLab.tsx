'use client'

import { useState } from 'react'
import { Image as ImageIcon, Video, Sparkles, Download, Loader2, Wand2, Zap, LayoutGrid, Type } from 'lucide-react'
import { generateImage, generateVideo } from './actions'

export default function MediaLab() {
    const [prompt, setPrompt] = useState('')
    const [loading, setLoading] = useState(false)
    const [result, setResult] = useState<{ url: string, type: 'image' | 'video', provider: string } | null>(null)
    const [mode, setMode] = useState<'image' | 'video'>('image')
    const [provider, setProvider] = useState<'fal' | 'pollinations'>('fal')

    const handleGenerate = async () => {
        if (!prompt) return
        setLoading(true)
        try {
            if (mode === 'image') {
                const res = await generateImage(prompt, provider)
                setResult({ url: res.url, type: 'image', provider: res.provider })
            } else {
                const res = await generateVideo(prompt)
                setResult({ url: res.url, type: 'video', provider: res.provider })
            }
        } catch (error: any) {
            alert(error.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-700">
            <div className="flex flex-col gap-2">
                <h1 className="text-5xl font-black tracking-tighter gradient-text">Media Lab Pro</h1>
                <p className="text-muted-foreground font-medium">Geração de imagens e vídeos de alta fidelidade para suas campanhas.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Control Panel */}
                <div className="lg:col-span-4 space-y-6">
                    <div className="glass-card rounded-4xl p-6 border-white/10 space-y-6">
                        <div className="flex p-1 bg-black/40 rounded-2xl border border-white/5">
                            <button 
                                onClick={() => setMode('image')}
                                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${mode === 'image' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-muted-foreground hover:text-white'}`}
                            >
                                <ImageIcon className="w-4 h-4" />
                                Imagem
                            </button>
                            <button 
                                onClick={() => setMode('video')}
                                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${mode === 'video' ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/20' : 'text-muted-foreground hover:text-white'}`}
                            >
                                <Video className="w-4 h-4" />
                                Vídeo
                            </button>
                        </div>

                        {mode === 'image' && (
                            <div className="space-y-3">
                                <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Motor de Geração</label>
                                <div className="grid grid-cols-2 gap-2">
                                    <button 
                                        onClick={() => setProvider('fal')}
                                        className={`p-3 rounded-2xl border text-[10px] font-black uppercase transition-all flex flex-col items-center gap-2 ${provider === 'fal' ? 'bg-blue-600/20 border-blue-500/50 text-blue-400' : 'bg-white/5 border-white/5 text-muted-foreground hover:border-white/20'}`}
                                    >
                                        <Zap className="w-5 h-5" />
                                        Fal.ai (Flux)
                                    </button>
                                    <button 
                                        onClick={() => setProvider('pollinations')}
                                        className={`p-3 rounded-2xl border text-[10px] font-black uppercase transition-all flex flex-col items-center gap-2 ${provider === 'pollinations' ? 'bg-emerald-600/20 border-emerald-500/50 text-emerald-400' : 'bg-white/5 border-white/5 text-muted-foreground hover:border-white/20'}`}
                                    >
                                        <Sparkles className="w-5 h-5" />
                                        Pollinations
                                    </button>
                                </div>
                            </div>
                        )}

                        <div className="space-y-3">
                            <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1 flex items-center gap-2">
                                <Type className="w-3 h-3" /> Descrição Criativa (Prompt)
                            </label>
                            <textarea 
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                placeholder="Descreva o que você imagina..."
                                className="w-full h-40 bg-black/40 border border-white/10 rounded-3xl p-6 text-sm text-white outline-none focus:ring-2 ring-blue-500/30 transition-all resize-none font-medium leading-relaxed"
                            />
                        </div>

                        <button 
                            onClick={handleGenerate}
                            disabled={loading || !prompt}
                            className={`w-full py-4 rounded-3xl font-black uppercase tracking-[0.2em] text-sm transition-all flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50
                                ${mode === 'image' ? 'bg-blue-600 hover:bg-blue-500' : 'bg-purple-600 hover:bg-purple-500'}
                                text-white shadow-2xl
                            `}
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    Processando Neurônios...
                                </>
                            ) : (
                                <>
                                    <Wand2 className="w-5 h-5" />
                                    Gerar {mode === 'image' ? 'Obra de Arte' : 'Vídeo Cinematic'}
                                </>
                            )}
                        </button>
                    </div>

                    <div className="bg-black/40 border border-white/5 rounded-3xl p-4 text-[10px] text-muted-foreground font-bold uppercase tracking-widest text-center">
                         Créditos Fal.ai Ativos • Sincronização em Tempo Real
                    </div>
                </div>

                {/* Display Area */}
                <div className="lg:col-span-8">
                    <div className="glass-card rounded-[40px] border-white/10 h-[600px] flex items-center justify-center overflow-hidden relative group">
                        {result ? (
                            <div className="w-full h-full flex flex-col">
                                <div className="absolute top-6 left-6 z-10 flex gap-2">
                                    <span className="bg-black/60 backdrop-blur-md border border-white/10 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest text-white flex items-center gap-2">
                                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                        {result.provider.toUpperCase()} AI
                                    </span>
                                </div>
                                <div className="absolute top-6 right-6 z-10">
                                    <a 
                                        href={result.url} 
                                        download 
                                        target="_blank"
                                        className="p-3 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-2xl text-white transition-all block"
                                    >
                                        <Download className="w-5 h-5" />
                                    </a>
                                </div>
                                
                                <div className="flex-1 bg-black/20 flex items-center justify-center rounded-[40px] overflow-hidden">
                                    {result.type === 'image' ? (
                                        <img 
                                            src={result.url} 
                                            alt="AI Result" 
                                            className="w-full h-full object-contain animate-in zoom-in-95 duration-1000" 
                                        />
                                    ) : (
                                        <video 
                                            src={result.url} 
                                            autoPlay 
                                            loop 
                                            muted 
                                            className="w-full h-full object-contain animate-in zoom-in-95 duration-1000"
                                        />
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="text-center space-y-4 opacity-40 group-hover:opacity-60 transition-opacity duration-500">
                                <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center mx-auto border border-white/5">
                                    <LayoutGrid className="w-10 h-10 text-muted-foreground" />
                                </div>
                                <div className="space-y-1">
                                    <p className="text-sm font-black uppercase tracking-widest">Aguardando seu comando</p>
                                    <p className="text-[10px] font-bold">O Canvas está pronto para a sua criação</p>
                                </div>
                            </div>
                        )}
                        
                        {loading && (
                            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-50 flex flex-col items-center justify-center gap-6">
                                <div className="relative">
                                    <div className="w-20 h-20 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin" />
                                    <Wand2 className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-blue-500 animate-pulse" />
                                </div>
                                <div className="flex flex-col items-center gap-1">
                                    <p className="text-xs font-black uppercase tracking-[0.3em] text-white">Renderizando Visão</p>
                                    <div className="w-32 h-1 bg-white/10 rounded-full overflow-hidden">
                                        <div className="h-full bg-blue-500 animate-progress" />
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="mt-6 grid grid-cols-3 gap-6">
                         <div className="p-4 bg-white/5 rounded-3xl border border-white/5 space-y-2">
                             <div className="flex items-center gap-2 text-[10px] font-black text-blue-400 uppercase tracking-widest">
                                 <Sparkles className="w-3 h-3" /> Estilo Cinematic
                             </div>
                             <p className="text-[10px] text-muted-foreground font-medium">Renderização física baseada em Octane para máxima fidelidade.</p>
                         </div>
                         <div className="p-4 bg-white/5 rounded-3xl border border-white/5 space-y-2">
                             <div className="flex items-center gap-2 text-[10px] font-black text-purple-400 uppercase tracking-widest">
                                 <Video className="w-3 h-3" /> Movimento Fluido
                             </div>
                             <p className="text-[10px] text-muted-foreground font-medium">Interpolação de frames por rede neural para vídeos sem flickering.</p>
                         </div>
                         <div className="p-4 bg-white/5 rounded-3xl border border-white/5 space-y-2">
                             <div className="flex items-center gap-2 text-[10px] font-black text-emerald-400 uppercase tracking-widest">
                                 <Download className="w-3 h-3" /> Exportação 4K
                             </div>
                             <p className="text-[10px] text-muted-foreground font-medium">Upscaling automático disponível para downloads em alta resolução.</p>
                         </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
