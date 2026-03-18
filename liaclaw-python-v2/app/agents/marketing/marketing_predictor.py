from app.core.base_agent import BaseAgent

class MarketingPredictorAgent(BaseAgent):
    def __init__(self):
        super().__init__(department="marketing", role="predictor")

    async def run(self, state: dict) -> dict:
        """
        Executa a lógica especialista do departamento marketing.
        Por enquanto herda o comportamento padrao via super().
        """
        user_input = state.get("input", "")
        print(f"[MARKETING - PREDICTOR] processando: {user_input[:40]}...")
        
        # Chama a execução padrão do pai
        response = await super().run(state)
        return response
