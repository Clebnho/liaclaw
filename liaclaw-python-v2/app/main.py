from typing import TypedDict, Annotated, List, Union, Optional
from pydantic import BaseModel
from fastapi import FastAPI, HTTPException
import uvicorn
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="LIACLAW Python Backend")

class UserMessage(BaseModel):
    user_id: str
    agency_id: str
    agent_id: Optional[str] = None
    task_id: Optional[str] = None
    content: str

class AgentResponse(BaseModel):
    response: str
    intent: str
    tokens_used: int

@app.get("/")
async def root():
    return {"status": "online", "message": "LIACLAW API Gateway is running"}

# Imports locais após a definição do App para evitar circular imports se necessário
from app.core.orchestrator import orchestrator
from app.core.queue_manager import queue_manager

@app.post("/v1/enqueue")
async def enqueue_task(data: UserMessage):
    print(f"[Python Gateway] Enfileirando tarefa assíncrona para {data.agency_id}")
    
    task_data = {
        "user_id": data.user_id,
        "agency_id": data.agency_id,
        "agent_id": data.agent_id,
        "content": data.content,
        "task_id": data.task_id,
        "mode": "async"
    }
    
    try:
        queue_manager.publish_task(task_data)
        return {"status": "enqueued", "message": "Sua solicitação está sendo processada.", "task_id": data.task_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro ao enfileirar tarefa: {str(e)}")

@app.post("/v1/process", response_model=AgentResponse)
async def process_task(data: UserMessage):
    print(f"[Python Gateway] Processando pedido de {data.user_id} (Agência: {data.agency_id})")
    
    try:
        result = await orchestrator.run(data.content, data.agency_id)
        return {
            "response": result.get("final_output", "Sem resposta do orquestrador."),
            "intent": result.get("intent", "UNKNOWN"),
            "tokens_used": 0
        }
    except Exception as e:
        print(f"[❌ Erro] Falha na orquestração Python: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Erro interno no motor Python: {str(e)}")

if __name__ == "__main__":
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
