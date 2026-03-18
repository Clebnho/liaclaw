from app.core.base_agent import BaseAgent

class ProductConsultantAgent(BaseAgent):
    def __init__(self):
        super().__init__(department="product", role="consultant")

    async def run(self, state: dict) -> dict:
        """
        Executa a lógica especialista do departamento product.
        Por enquanto herda o comportamento padrao via super().
        """
        user_input = state.get("input", "")
        print(f"[PRODUCT - CONSULTANT] processando: {user_input[:40]}...")
        
        # Chama a execução padrão do pai
        response = await super().run(state)
        return response
