'use client';

import { useState, useEffect } from 'react';
import { TrendingUp, DollarSign, Target, Calculator, BarChart3, ArrowRight, Zap, Brain, Loader2 } from 'lucide-react';
import { createSimulationTask, getTaskStatus } from '../../actions';

export default function SimulatorPage() {
    const [budget, setBudget] = useState(1000);
    const [niche, setNiche] = useState('Marketing Digital');
    const [loading, setLoading] = useState(false);
    const [taskStatus, setTaskStatus] = useState<'IDLE' | 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED'>('IDLE');
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState('');

    const runSimulation = async () => {
        setLoading(true);
        setTaskStatus('PENDING');
        setError('');
        setResult(null);

        try {
            const { taskId } = await createSimulationTask({ budget, niche });
            
            // Polling para status da tarefa
            const poll = setInterval(async () => {
                const statusData = await getTaskStatus(taskId);
                if (!statusData) return;

                setTaskStatus(statusData.status as any);

                if (statusData.status === 'COMPLETED' && statusData.result) {
                    setResult(statusData.result);
                    setLoading(false);
                    clearInterval(poll);
                } else if (statusData.status === 'FAILED') {
                    setError(statusData.error || 'Falha no processamento da simulação.');
                    setLoading(false);
                    clearInterval(poll);
                }
            }, 2000); // Polling a cada 2 segundos

        } catch (err) {
            console.error('Erro ao iniciar simulação:', err);
            setError('Erro ao enfileirar a simulação no RabbitMQ.');
            setLoading(false);
            setTaskStatus('FAILED');
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex justify-between items-end">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight mb-2">
                        Simulador de <span className="gradient-text">Resultados</span>
                    </h2>
                    <p className="text-muted-foreground">
                        Preveja ROI, CAC e Conversão usando o modelo estatístico do LIACLAW (Fluxo Assíncrono).
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Inputs */}
                <div className="glass p-8 rounded-3xl space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-muted-foreground flex items-center gap-2">
                            <DollarSign className="w-4 h-4" /> Orçamento Mensal (R$)
                        </label>
                        <input 
                            type="number" 
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                            value={budget}
                            onChange={(e) => setBudget(Number(e.target.value))}
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-muted-foreground flex items-center gap-2">
                            <Target className="w-4 h-4" /> Nicho / Segmento
                        </label>
                        <input 
                            type="text" 
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                            value={niche}
                            onChange={(e) => setNiche(e.target.value)}
                        />
                    </div>

                    <button 
                        onClick={runSimulation}
                        disabled={loading}
                        className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold py-4 rounded-2xl shadow-lg shadow-blue-600/20 transition-all flex items-center justify-center gap-2 group"
                    >
                        {loading ? (
                            <Zap className="w-5 h-5 animate-spin" />
                        ) : (
                            <>
                                Executar Simulação IA
                                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                            </>
                        )}
                    </button>
                    
                    <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl flex gap-3 text-sm text-amber-200">
                        <Brain className="w-5 h-5 shrink-0" />
                        <p>Fila Industrial: O motor Python processará sua solicitação em background via RabbitMQ.</p>
                    </div>
                </div>

                {/* Result Display */}
                <div className="lg:col-span-2 glass rounded-3xl p-8 relative overflow-hidden min-h-[400px]">
                    {taskStatus === 'IDLE' && (
                        <div className="h-full flex flex-col items-center justify-center text-center space-y-4 text-muted-foreground">
                            <Calculator className="w-20 h-20 opacity-10" />
                            <p className="text-lg">Aguardando parâmetros para iniciar análise...</p>
                        </div>
                    )}

                    {(taskStatus === 'PENDING' || taskStatus === 'RUNNING') && (
                        <div className="h-full flex flex-col items-center justify-center text-center space-y-6">
                            <div className="relative">
                                <Loader2 className="w-16 h-16 text-blue-500 animate-spin" />
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <div className="w-8 h-8 bg-blue-500/20 rounded-full blur-xl animate-pulse" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-xl font-bold">Processando Simulação...</h3>
                                <p className="text-muted-foreground animate-pulse">
                                    {taskStatus === 'PENDING' ? 'Na fila do RabbitMQ...' : 'Motor Python executando LangGraph...'}
                                </p>
                            </div>
                        </div>
                    )}

                    {taskStatus === 'FAILED' && (
                        <div className="h-full flex flex-col items-center justify-center text-center space-y-4 text-red-500">
                        <Zap className="w-16 h-16 opacity-20" />
                        <h3 className="text-xl font-bold">Falha na Simulação</h3>
                        <p className="text-muted-foreground">{error}</p>
                        <button onClick={runSimulation} className="text-blue-500 font-bold hover:underline">Tentar novamente</button>
                    </div>
                    )}

                    {taskStatus === 'COMPLETED' && result && (
                        <div className="animate-in zoom-in-95 fade-in duration-500">
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-3">
                                    <TrendingUp className="text-emerald-500 w-8 h-8" />
                                    <h3 className="text-2xl font-bold">Relatório Preditivo Industrial</h3>
                                </div>
                                <div className="text-[10px] font-bold uppercase tracking-widest bg-emerald-500/10 text-emerald-500 px-3 py-1 rounded-full border border-emerald-500/20">
                                    Finalizado via RabbitMQ
                                </div>
                            </div>
                            
                            <div className="prose prose-invert max-w-none prose-p:text-lg prose-headings:gradient-text">
                                <div className="p-6 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl whitespace-pre-wrap">
                                    {result.response}
                                </div>
                            </div>

                            <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
                                <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                                    <div className="text-xs uppercase text-muted-foreground font-bold mb-1">Confiança</div>
                                    <div className="text-2xl font-bold text-blue-500">92%</div>
                                </div>
                                <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                                    <div className="text-xs uppercase text-muted-foreground font-bold mb-1">Status</div>
                                    <div className="text-lg font-bold text-emerald-500 uppercase tracking-tighter">Sucesso</div>
                                </div>
                                <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                                    <div className="text-xs uppercase text-muted-foreground font-bold mb-1">Intenção</div>
                                    <div className="text-lg font-bold text-orange-500">{result.intent}</div>
                                </div>
                                <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                                    <div className="text-xs uppercase text-muted-foreground font-bold mb-1">Active Learning</div>
                                    <div className="text-lg font-bold text-purple-500">{result.active_learning ? 'Sim' : 'Não'}</div>
                                </div>
                            </div>
                        </div>
                    )}
                    
                    {/* Background Glow */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 blur-[100px] pointer-events-none" />
                </div>
            </div>
        </div>
    );
}
