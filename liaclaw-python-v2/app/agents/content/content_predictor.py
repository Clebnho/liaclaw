from app.core.base_agent import BaseAgent

class ContentPredictorAgent(BaseAgent):
    def __init__(self):
        super().__init__(department="content", role="predictor")

    async def run(self, state: dict) -> dict:
        """
        Executa a lógica especialista do departamento content.
        Por enquanto herda o comportamento padrao via super().
        """
        user_input = state.get("input", "")
        print(f"[CONTENT - PREDICTOR] processando: {user_input[:40]}...")
        
        # Chama a execução padrão do pai
        response = await super().run(state)
        return response
