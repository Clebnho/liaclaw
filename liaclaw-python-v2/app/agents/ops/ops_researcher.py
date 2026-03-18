from app.core.base_agent import BaseAgent

class OpsResearcherAgent(BaseAgent):
    def __init__(self):
        super().__init__(department="ops", role="researcher")

    async def run(self, state: dict) -> dict:
        """
        Executa a lógica especialista do departamento ops.
        Por enquanto herda o comportamento padrao via super().
        """
        user_input = state.get("input", "")
        print(f"[OPS - RESEARCHER] processando: {user_input[:40]}...")
        
        # Chama a execução padrão do pai
        response = await super().run(state)
        return response
