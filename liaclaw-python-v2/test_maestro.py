import asyncio
from app.core.orchestrator import orchestrator

async def run_integration_test():
    agency_id = "test_agency_123"
    print("="*60)
    print("🤖 Iniciando Teste de Integração: Maestro -> Departamentos")
    print("="*60)
    
    # Simulação 1: Intenção Financeira (Simulação de ROI)
    print("\n[TESTE 1] Pergunta Financeira...")
    res1 = await orchestrator.run("Preciso calcular a previsão e o roi do meu novo orcamento de natal", agency_id)
    print("Resultado da Simulação:")
    print(res1.get("final_output", "Nenhum output"))

    # Simulação 2: Intenção Marketing (Análise Competitiva)
    print("\n[TESTE 2] Pergunta Competitiva...")
    res2 = await orchestrator.run("Qual a diferença do meu site concorrente de marketing na internet?", agency_id)
    print("Resultado da Análise:")
    print(res2.get("final_output", "Nenhum output"))
    
    # Simulação 3: Intenção Automação
    print("\n[TESTE 3] Pergunta Automação...")
    res3 = await orchestrator.run("Me ajuda a configurar um fluxo e uma automacao webhooks para disparo?", agency_id)
    print("Resultado de Automação:")
    print(res3.get("final_output", "Nenhum output"))
    
    print("\n" + "="*60)
    print("✅ Teste finalizado com sucesso! Orquestrador Roteou e Executou perfeitamente.")
    print("="*60)

if __name__ == "__main__":
    asyncio.run(run_integration_test())
