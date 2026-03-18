import json
import os
import time
import sys
import asyncio
from dotenv import load_dotenv

# Adiciona o diretório raiz ao path para encontrar o app
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.core.orchestrator import orchestrator
from app.core.database import update_task_status, SessionLocal, text

load_dotenv()

async def process_task_async(task_id, agency_id, content):
    """Executa a orquestração de forma totalmente assíncrona"""
    print(f"[👷 Worker] Processando tarefa {task_id} para agência {agency_id}...")
    
    loop = asyncio.get_event_loop()
    await loop.run_in_executor(None, update_task_status, task_id, "RUNNING")
    
    try:
        # Executa a orquestração (LangGraph)
        result = await orchestrator.run(content, agency_id)
        
        formatted_result = {
            "response": result.get("final_output", "Sem resposta."),
            "intent": result.get("intent", "UNKNOWN"),
            "active_learning": result.get("learned_something", False)
        }
        
        await loop.run_in_executor(None, update_task_status, task_id, "COMPLETED", formatted_result)
        print(f"[✅ Worker] Tarefa {task_id} concluída.")
        
    except Exception as e:
        print(f"[❌ Worker] Falha: {str(e)}")
        await loop.run_in_executor(None, update_task_status, task_id, "FAILED", None, str(e))

async def start_worker():
    print("[👷 Worker v5] Iniciando modo Polling Async (Safe-Mode)...")
    
    while True:
        loop = asyncio.get_event_loop()
        
        def fetch_task():
            session = SessionLocal()
            try:
                # O schema Prisma mapeia "Agency" -> "id", mas no modelo "Task" 
                # pode não haver agencyId direto, usamos agentId -> Agent -> agencyId se necessário.
                # No schema visualizado, Task tem agentId.
                # Vamos buscar agentId e payload. A agência será extraída do payload ou via join.
                query = text("""
                    SELECT t.id, t.payload, a."agencyId"
                    FROM "Task" t
                    JOIN "Agent" a ON t."agentId" = a.id
                    WHERE t.status = 'PENDING'
                    ORDER BY t."createdAt" ASC
                    LIMIT 1
                """)
                # Fallback se o JOIN falhar (casos de agentId 'system-simulator')
                fallback_query = text("""
                    SELECT id, payload, NULL as "agencyId"
                    FROM "Task"
                    WHERE status = 'PENDING'
                    ORDER BY "createdAt" ASC
                    LIMIT 1
                """)
                
                try:
                    return session.execute(query).fetchone()
                except:
                    return session.execute(fallback_query).fetchone()
            finally:
                session.close()

        task = await loop.run_in_executor(None, fetch_task)
            
        if task:
            task_id, payload, agency_id = task
            print(f"[👷 Worker] Nova tarefa encontrada: {task_id}")
            
            payload_dict = payload if isinstance(payload, dict) else json.loads(payload)
            
            # Se agency_id for NULL (system tasks), tenta pegar do payload se existir
            final_agency_id = agency_id or payload_dict.get("agency_id", "MASTER")
            content = payload_dict.get("content") or payload_dict.get("niche", "Marketing")
            
            # Processa
            await process_task_async(task_id, final_agency_id, content)
        
        await asyncio.sleep(2)

if __name__ == "__main__":
    asyncio.run(start_worker())
