import os

departments = [
    "analytics", "automation", "content", "crm", "finance",
    "growth", "marketing", "ops", "product", "sales", "seo", "support"
]
roles = [
    "analyzer", "builder", "consultant", "generator", "manager",
    "monitor", "optimizer", "planner", "predictor", "researcher"
]

base_dir = "/home/guest/Área de trabalho/liaclaw/liaclaw-python-v2/app/agents"

# Criar past base se não existir
os.makedirs(base_dir, exist_ok=True)
open(os.path.join(base_dir, "__init__.py"), "a").close()

for dep in departments:
    dep_dir = os.path.join(base_dir, dep)
    os.makedirs(dep_dir, exist_ok=True)
    open(os.path.join(dep_dir, "__init__.py"), "a").close()

    for role in roles:
        file_path = os.path.join(dep_dir, f"{dep}_{role}.py")
        class_name = f"{dep.capitalize()}{role.capitalize()}Agent"
        
        content = f"""from app.core.base_agent import BaseAgent

class {class_name}(BaseAgent):
    def __init__(self):
        super().__init__(department="{dep}", role="{role}")

    async def run(self, state: dict) -> dict:
        \"\"\"
        Executa a lógica especialista do departamento {dep}.
        Por enquanto herda o comportamento padrao via super().
        \"\"\"
        user_input = state.get("input", "")
        print(f"[{dep.upper()} - {role.upper()}] processando: {{user_input[:40]}}...")
        
        # Chama a execução padrão do pai
        response = await super().run(state)
        return response
"""
        with open(file_path, "w", encoding="utf-8") as f:
            f.write(content)

print("Estrutura completa de todos os 120 Agentes criada/atualizada com sucesso!")
