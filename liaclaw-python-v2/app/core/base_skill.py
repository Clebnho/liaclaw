from typing import Any, Dict, Optional

class BaseSkill:
    """
    Classe Abstrata para Skills.
    Skills são capacidades específicas ("ferramentas de IA") alocadas ao agente.
    """
    def __init__(self, name: str, description: str):
        self.name = name
        self.description = description

    async def execute(self, params: Dict[str, Any]) -> Any:
        """
        Método a ser implementado por skills reais (Ex: Buscar na Web, Gerar Gráfico).
        """
        raise NotImplementedError("This skill must implement the execute method.")
