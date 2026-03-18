from typing import Any, Dict, List
from pydantic import BaseModel
from app.core.base_skill import BaseSkill

class BaseAgent:
    """
    Classe abstrata base para todos os agentes departamentais (Analyzer, Builder, etc).
    Padroniza a forma como o Orquestrador repassa o contexto para os agentes específicos.
    """
    
    def __init__(self, department: str, role: str, skills: List[BaseSkill] = None):
        self.department = department
        self.role = role
        self.skills = skills or []

    def get_skill(self, name: str) -> BaseSkill:
        for s in self.skills:
            if s.name == name:
                return s
        return None

    async def run(self, state: dict) -> dict:
        """
        Executa a lógica principal do agente, recebendo o estado completo do LangGraph.
        Pode ser sobrescrito pelos filhos, mas garante suporte a respostas padronizadas.
        """
        user_input = state.get("input", "")
        
        # Simula acionamento nativo de skills disponíveis
        skills_info = ", ".join([sk.name for sk in self.skills]) if self.skills else "nenhuma skill acoplada"
        
        response = f"[{self.department.upper()}_{self.role.upper()}] processou sua solicitação: '{user_input}'. (Skills: {skills_info})"
        
        return {"final_output": response}
