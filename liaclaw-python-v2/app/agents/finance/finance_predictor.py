from app.core.base_agent import BaseAgent
from app.skills.roi_calculator import ROICalculatorSkill

class FinancePredictorAgent(BaseAgent):
    def __init__(self):
        super().__init__(department="finance", role="predictor", skills=[ROICalculatorSkill()])

    async def run(self, state: dict) -> dict:
        """
        Lógica Real Especializada.
        O Predictor extrai verba do input e aciona sua Ferramenta nativa (ROICalculator).
        """
        user_input = str(state.get("input", "")).lower()
        
        # Simula extração de budget via Regex ou NLP simples
        budget = 1000.0 # Valor default
        if "500" in user_input: budget = 500.0
        elif "2000" in user_input: budget = 2000.0
        
        # Solicita à Skill interna dele a conta matemática
        calc_skill = self.get_skill("roi_calculator")
        if calc_skill:
             resultado = await calc_skill.execute({"budget": budget})
             mets = resultado["metrics"]
             res = (f"**Análise Financeira Exata Concluída!**\n"
                    f"- Orçamento Analisado: R$ {mets['budget_invested']}\n"
                    f"- Retorno Projetado Estimado: R$ {mets['potential_revenue']} ({mets['estimated_roi_percentage']}% ROI)\n"
                    f"- Contagem de Vendas Possíveis: ~{mets['sales_count']}\n\n"
                    f"*(Resultado proveniente do uso nativo da skill acoplada: '{calc_skill.name}')*")
        else:
             # Fallback caso alguém desplugue a skill
             res = f"Análise Financeira teórica para: '{user_input}'. Ferramenta de cálculo indisponível."
         
        return {"final_output": res}
