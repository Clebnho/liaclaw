from app.core.base_skill import BaseSkill
from typing import Any, Dict

class ROICalculatorSkill(BaseSkill):
    """
    Skill de Negócios: Calcula projeções de ROI baseado em um orçamento estimado.
    """
    def __init__(self):
        super().__init__(
            name="roi_calculator",
            description="Calcula projeções financeiras (ROI, Lucro Estimado) com base em valores de mercado e orçamento recebido."
        )

    async def execute(self, params: Dict[str, Any]) -> Any:
        budget = params.get("budget", 1000.0)
        cpc = 1.5
        conversion_rate = 0.05
        ticket = 150.0
        
        clicks = budget / cpc
        sales = clicks * conversion_rate
        revenue = sales * ticket
        roi = (revenue - budget) / budget * 100
        
        return {
            "status": "success",
            "metrics": {
                "budget_invested": budget,
                "potential_revenue": round(revenue, 2),
                "estimated_roi_percentage": round(roi, 2),
                "sales_count": round(sales)
            }
        }
