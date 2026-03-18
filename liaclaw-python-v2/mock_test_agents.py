import asyncio
from app.agents.finance.finance_predictor import FinancePredictorAgent
from app.agents.marketing.marketing_researcher import MarketingResearcherAgent

async def test_agents():
    # Teste do Módulo Financeiro
    finance_agent = FinancePredictorAgent()
    state_fin = {"input": "Quero prever o ROI da minha campanha de Natal"}
    res_fin = await finance_agent.run(state_fin)
    print("FINANCE PREDICTOR RESPONSE:", res_fin["final_output"])
    
    # Teste do Módulo Marketing
    mkt_agent = MarketingResearcherAgent()
    state_mkt = {"input": "Analise o site do meu concorrente para mim"}
    res_mkt = await mkt_agent.run(state_mkt)
    print("MARKETING RESEARCHER RESPONSE:", res_mkt["final_output"])

if __name__ == "__main__":
    asyncio.run(test_agents())
