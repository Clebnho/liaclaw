from app.core.base_agent import BaseAgent

class AnalyticsOptimizerAgent(BaseAgent):
    def __init__(self):
        super().__init__(department="analytics", role="optimizer")

    async def run(self, state: dict) -> dict:
        """
        Executa a lógica especialista do departamento analytics.
        Por enquanto herda o comportamento padrao via super().
        """
        user_input = state.get("input", "")
        print(f"[ANALYTICS - OPTIMIZER] processando: {user_input[:40]}...")
        
        # Chama a execução padrão do pai
        response = await super().run(state)
        return response
