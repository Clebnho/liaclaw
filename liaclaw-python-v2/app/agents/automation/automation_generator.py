from app.core.base_agent import BaseAgent

class AutomationGeneratorAgent(BaseAgent):
    def __init__(self):
        super().__init__(department="automation", role="generator")

    async def run(self, state: dict) -> dict:
        """
        Executa a lógica especialista do departamento automation.
        Por enquanto herda o comportamento padrao via super().
        """
        user_input = state.get("input", "")
        print(f"[AUTOMATION - GENERATOR] processando: {user_input[:40]}...")
        
        # Chama a execução padrão do pai
        response = await super().run(state)
        return response
