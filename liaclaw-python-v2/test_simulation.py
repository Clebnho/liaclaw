import json
import time
import sys
import os

# Adiciona o path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.core.database import SessionLocal, text

def run_test():
    agency_id = '74052457-431a-422a-903d-4fc3c8d50402'
    agent_id = 'agent-sophia'
    session = SessionLocal()
    
    print(f"--- TESTE 1: SIMULAÇÃO DE MARKETING ---")
    payload = {"niche": "E-commerce de Moda", "budget": 5000, "content": "Prever ROI para campanha de inverno", "agency_id": agency_id}
    
    # Insere a Task
    query = text("""
        INSERT INTO "Task" (id, "agentId", type, payload, status, "createdAt", "updatedAt")
        VALUES (gen_random_uuid(), :agent_id, 'SIMULATION', :payload, 'PENDING', now(), now())
        RETURNING id
    """)
    task_id = session.execute(query, {"agent_id": agent_id, "payload": json.dumps(payload)}).fetchone()[0]
    session.commit()
    print(f"Task criada: {task_id}. Aguardando processamento...")

    # Polling para resultado
    for _ in range(30):
        time.sleep(2)
        res = session.execute(text('SELECT status, result FROM "Task" WHERE id = :id'), {"id": task_id}).fetchone()
        if res[0] == 'COMPLETED':
            print(f"✅ Task Concluída!")
            print(f"Resultado: {res[1]}")
            break
        elif res[0] == 'FAILED':
            print(f"❌ Task Falhou.")
            break
        print(f"Status: {res[0]}...")
    
    print(f"\n--- TESTE 1.1: CACHE (REPETIÇÃO) ---")
    # Repetir o mesmo input para ver o hit de cache nos logs do worker
    task_id_v2 = session.execute(query, {"agent_id": agent_id, "payload": json.dumps(payload)}).fetchone()[0]
    session.commit()
    print(f"Task (repetida) criada: {task_id_v2}. Aguardando Cache Hit...")

    for _ in range(15):
        time.sleep(2)
        res = session.execute(text('SELECT status FROM "Task" WHERE id = :id'), {"id": task_id_v2}).fetchone()
        if res[0] == 'COMPLETED':
            print(f"✅ Task Concluída via Cache!")
            break
    
    session.close()

if __name__ == "__main__":
    run_test()
