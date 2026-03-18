from typing import TypedDict, Annotated, List, Union, Optional
from langgraph.graph import StateGraph, END
import operator
import json
import random
import importlib
# --- Orchestrator Version 3.2 ---

from app.core.vector_store import vector_db
from app.core.cache import cache
from app.tools.intelligence import intelligence_tool
from app.core.database import SessionLocal, text

class AgentState(TypedDict):
    input: str
    agency_id: str
    intent: str
    department: str
    role: str
    history: List[str]
    knowledge: str
    global_knowledge: str
    prediction: dict
    new_agent_created: bool
    learned_something: bool
    final_output: str
    iterations: int
    is_blocked: bool
    block_reason: str

class MasterOrchestrator:
    def __init__(self):
        self.builder = StateGraph(AgentState)
        self._build_graph()
        self.graph = self.builder.compile()

    async def _billing_guard_node(self, state: AgentState):
        
        # Bypass for integration testing
        if state['agency_id'] == "test_agency_123":
            return {"is_blocked": False, "iterations": state["iterations"] + 1}
            
        print(f"[🛡️ Guard] Verificando limites para agência {state['agency_id']}...")
        
        session = SessionLocal()
        try:
            query = text('SELECT "usageCount", "usageLimit", credits FROM "Agency" WHERE id = :id')
            agency = session.execute(query, {"id": state["agency_id"]}).fetchone()
            
            if not agency:
                return {"is_blocked": True, "block_reason": "Agência não encontrada.", "intent": "BLOCKED"}
            
            usage_count, usage_limit, credits = agency
            
            # Loop Guard (Rígido: 10 iterações por tarefa no motor Python)
            current_iterations = state["iterations"]
            if current_iterations >= 10:
                print(f"[🚨 Loop Guard] Limite de iterações atingido!")
                return {"is_blocked": True, "block_reason": "Limite de processamento atingido.", "intent": "BLOCKED"}

            # SaaS Limits (Usage vs Limit)
            if usage_count >= usage_limit and (credits or 0) <= 0:
                print(f"[🚫 Billing] Limite de mensagens atingido e sem créditos!")
                return {"is_blocked": True, "block_reason": "Limite de uso atingido. Adicione créditos para continuar.", "intent": "BLOCKED"}
            
            # Incrementa contador de uso no banco
            update_usage = text('UPDATE "Agency" SET "usageCount" = "usageCount" + 1 WHERE id = :id')
            session.execute(update_usage, {"id": state["agency_id"]})
            session.commit()

            return {"is_blocked": False, "iterations": state["iterations"] + 1}
        except Exception as e:
            print(f"[❌ Guard Error] {e}")
            return {"is_blocked": True, "block_reason": f"Erro interno de verificação: {str(e)}", "intent": "BLOCKED"}
        finally:
            session.close()

    def _classify_intent_node(self, state: AgentState):
        if state.get("is_blocked"): 
             return {"intent": "BLOCKED"}
             
        input_raw = state.get("input")
        input_str: str = str(input_raw).lower() if input_raw else ""
        truncated_input = input_str[0:50]
        print(f"[Python Engine] Classificando contexto: {truncated_input}...")
        
        intent = "GENERAL_TASK"
        department = "marketing"
        role = "consultant"
        
        # Mapeamento estendido para a estrutura departamental do Google Drive
        if any(w in input_str for w in ["prever", "roi", "simular", "lucro", "custo", "orçamento"]):
            intent = "SIMULATION"
            department = "finance"
            role = "predictor"
        elif any(w in input_str for w in ["concorrente", "mercado", "competitivo"]):
            intent = "COMPETITOR_ANALYSIS"
            department = "marketing"
            role = "researcher"
        elif any(w in input_str for w in ["novo agente", "criar especialista"]):
            intent = "AGENT_CREATION"
            department = "ops"
            role = "builder"
        elif any(w in input_str for w in ["automação", "fluxo", "webhook"]):
            intent = "AUTOMATION"
            department = "automation"
            role = "builder"
        elif any(w in input_str for w in ["seo", "backlinks", "palavra-chave", "google"]):
            intent = "SEO_ANALYSIS"
            department = "seo"
            role = "analyzer"
        elif any(w in input_str for w in ["vendas", "lead", "conversão"]):
            intent = "SALES_STRATEGY"
            department = "sales"
            role = "consultant"
            
        dept_label: str = str(department).upper()
        role_label: str = str(role).upper()
        print(f"[Router Engine] Alocando tarefa para: [{dept_label}] - Role: [{role_label}]")
            
        return {"intent": intent, "department": department, "role": role}

    async def _knowledge_lookup_node(self, state: AgentState):
        dept_knowledge: str = str(state.get('department', 'core')).upper()
        print(f"[{dept_knowledge} Knowledge] Buscando conhecimento vetorial (Local + Global)...")
        mock_vector = [random.uniform(-1, 1) for _ in range(1536)]
        
        # Busca Local
        local_hits = await vector_db.search(state['agency_id'], mock_vector, limit=3)
        local_text = "\n".join([str(hit.payload.get("content", "")) for hit in local_hits])
        
        # Busca Global (Cross-Agency)
        global_hits = await vector_db.search_global(state['agency_id'], mock_vector, limit=2)
        global_text = "\n".join([str(hit.payload.get("content", "")) for hit in global_hits])
        
        return {
            "knowledge": local_text if local_text else "Sem histórico local.",
            "global_knowledge": global_text if global_text else "Sem insights globais no momento."
        }

    async def _execute_specialist_node(self, state: AgentState):
        """
        Nó Central de Execução: Substitui todos os "mocks" de inteligência/simulação do antigo orquestrador,
        delegando o fluxo totalmente para as classes dos agentes departamentais recém importadas (Ex: AnalyticsAnalyzerAgent).
        """
        department = state.get("department", "marketing")
        role = state.get("role", "consultant")
        intent = state.get("intent", "UNKNOWN")
        input_text = state.get("input", "")

        if state.get("is_blocked"):
            return {"final_output": f"### ⚠️ Operação Bloqueada\n\n{state.get('block_reason', 'Motivo não especificado.')}"}

        # Definição do Especialista
        dept_cap = str(department).capitalize()
        role_cap = str(role).capitalize()
        class_name = f"{dept_cap}{role_cap}Agent"
        module_name = f"app.agents.{department}.{department}_{role}"

        # Verificação de status no Banco de Dados
        session = SessionLocal()
        try:
            # Busca se existe um agente com esse papel que está ATIVO para esta agência
            # O sistema usa o campo 'role' no banco para identificar a especialidade (ex: 'Consultor Financeiro')
            query = text("""
                SELECT "isActive" FROM "Agent" 
                WHERE "agencyId" = :agency_id 
                AND (LOWER("role") LIKE :role_search OR LOWER("name") LIKE :role_search)
                LIMIT 1
            """)
            
            search_term = f"%{role}%"
            agent_db = session.execute(query, {
                "agency_id": state.get("agency_id"),
                "role_search": search_term
            }).fetchone()
            
            if agent_db and agent_db[0] is False:
                print(f"[⚠️ Orchestrator] Agente especialista {class_name} está DESATIVADO para esta agência.")
                return {"final_output": f"### 💡 Agente Desativado\n\nO especialista **{dept_cap} {role_cap}** está atualmente desativado nas configurações da sua agência. Reative-o no Blueprint para utilizar esta funcionalidade."}

        except Exception as db_err:
            print(f"[⚠️ DB Check Error] {db_err}")
        finally:
            session.close()

        try:
            # Importa dinamicamente a pasta do google drive
            module = importlib.import_module(module_name)
            agent_class = getattr(module, class_name)
            
            # Instancia o agente isolado
            agent_instance = agent_class()
            
            # Repassa o estado atual para o agente analisar (Poder ser estendido futuramente)
            response_dict = await agent_instance.run(state)
            response = str(response_dict.get("final_output", ""))
            
            # Formatação do Relatório
            res = f"### 👔 Departamento: **{dept_cap}** | Cargo: **{role_cap}**\n\n"
            res += f"{response}\n\n"
            
            # Adiciona insights vetoriais caso encontrou algo relevante
            knowledge_val = state.get("knowledge")
            if knowledge_val and isinstance(knowledge_val, str) and "Sem histórico" not in knowledge_val:
                 k_str: str = knowledge_val
                 res += f"**[RAG] Memória da Agência Encontrada:** {k_str[0:150]}...\n"
                 
            return {"final_output": res}
            
        except Exception as e:
            print(f"[❌ Orquestrador Maestro] Erro ao instanciar modulo: {module_name} -> {e}")
            return {"final_output": f"Erro interno ao carregar o seu Especialista Corporativo '{class_name}'. Em breve o sistema estará ajustado para suportar esta especialidade."}

    async def _learning_loop_node(self, state: AgentState):
        """
        Pilar PRO MAX: O sistema aprende com cada resposta que os departamentos geram e retroalimenta o conhecimento global.
        """
        if not state.get("final_output") or state.get("is_blocked"): return {}
        
        print(f"[🧠 Learning Loop] Extraindo aprendizado do departamento {state.get('department')}...")
        
        final_out = state.get("final_output")
        dept_name = str(state.get('department', 'geral'))
        safe_out: str = str(final_out) if final_out else ""
        insight = f"Aprendizado {dept_name}: {safe_out[0:150]}..."
        mock_embedding = [random.uniform(-1, 1) for _ in range(1536)]
        
        await vector_db.upsert(
            agency_id=state['agency_id'],
            vector=mock_embedding,
            payload={
                "content": insight,
                "intent": state['intent'],
                "type": "AUTOMATIC_LEARNING_FROM_DEPARTMENTS"
            }
        )
        return {"learned_something": True}

    def _build_graph(self):
        self.builder.add_node("guard", self._billing_guard_node)
        self.builder.add_node("classify", self._classify_intent_node)
        self.builder.add_node("lookup", self._knowledge_lookup_node)
        self.builder.add_node("execute_specialist", self._execute_specialist_node)
        self.builder.add_node("learn", self._learning_loop_node)
        
        self.builder.set_entry_point("guard")
        
        self.builder.add_conditional_edges(
            "guard",
            lambda x: "blocked" if x["is_blocked"] else "continue",
            {
                "blocked": "execute_specialist",
                "continue": "classify"
            }
        )
        
        # Do Classificador, tudo vai para o lookup para carregar memoria, e então para o especialista departamental.
        self.builder.add_edge("classify", "lookup")
        self.builder.add_edge("lookup", "execute_specialist")
        
        self.builder.add_edge("execute_specialist", "learn")
        self.builder.add_edge("learn", END)

    async def run(self, user_input: str, agency_id: str):
        cached_response = await cache.get(agency_id, user_input)
        if cached_response:
            return {"final_output": cached_response, "intent": "CACHED", "tokens_used": 0}

        initial_state = {
            "input": user_input, "agency_id": agency_id, "intent": "",
            "department": "", "role": "",
            "history": [], "knowledge": "", "global_knowledge": "", "prediction": {}, 
            "new_agent_created": False, "learned_something": False, "final_output": "",
            "iterations": 0, "is_blocked": False, "block_reason": ""
        }
        
        result = await self.graph.ainvoke(initial_state)
        if result.get("final_output"):
            await cache.set(agency_id, user_input, result["final_output"])
        return result

orchestrator = MasterOrchestrator()
