from app.core.base_agent import BaseAgent

class MarketingAnalyzerAgent(BaseAgent):
    def __init__(self):
        super().__init__(department="marketing", role="analyzer")

    async def run(self, state: dict) -> dict:
        """
        Executa a lógica especialista do departamento marketing.
        Por enquanto herda o comportamento padrao via super().
        """
        user_input = state.get("input", "")
        print(f"[MARKETING - ANALYZER] processando: {user_input[:40]}...")
        
        # Chama a execução padrão do pai
        response = await super().run(state)
        return response
