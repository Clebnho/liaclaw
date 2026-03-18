import os
import glob
import re

agents_dir = "/home/guest/Área de trabalho/liaclaw/liaclaw-python-v2/app/agents"

print(f"Buscando agentes para migrar na pasta {agents_dir}...")

for root, dirs, files in os.walk(agents_dir):
    for file in files:
        if file.endswith(".py") and file != "__init__.py":
            filepath = os.path.join(root, file)
            department = os.path.basename(root)
            # Exemplo de arquivo: analytics_analyzer.py -> role: analyzer
            parts = file.replace(".py", "").split("_")
            if len(parts) >= 2:
                role = parts[-1]
                
                # Nome da classe esperado (ex: AnalyticsAnalyzerAgent)
                class_name = f"{department.capitalize()}{role.capitalize()}Agent"
                
                # Conteúdo padronizado
                new_content = f"""from app.core.base_agent import BaseAgent

class {class_name}(BaseAgent):
    def __init__(self):
        super().__init__(department="{department}", role="{role}")

    async def run(self, state: dict) -> dict:
        \"\"\"
        Executa a lógica especialista do departamento {department}.
        Por enquanto herda o comportamento padrao via super().
        \"\"\"
        user_input = state.get("input", "")
        print(f"[{department.upper()} - {role.upper()}] processando: {{user_input[:40]}}...")
        
        # Chama a execução padrão do pai
        response = await super().run(state)
        return response
"""
                with open(filepath, "w", encoding="utf-8") as f:
                    f.write(new_content)
                
print("Migração de todos os agentes para a arquitetura com BaseAgent concluída com sucesso.")
