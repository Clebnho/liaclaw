import json
import time
import sys
import os

# Adiciona o path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.core.database import SessionLocal, text

def test_billing():
    agency_id = '74052457-431a-422a-903d-4fc3c8d50402'
    agent_id = 'agent-sophia'
    session = SessionLocal()
    
    print(f"--- TESTE 2: BLOQUEIO DE FATURAMENTO (BILLING GUARD) ---")
    
    # 1. Coloca a agência no limite
    print("Forçando limite na agência...")
    session.execute(text('UPDATE "Agency" SET "usageCount" = 1000, \"usageLimit\" = 1000, credits = 0 WHERE id = :id'), {"id": agency_id})
    session.commit()
    
    payload = {"content": "Esta mensagem deve ser bloqueada", "agency_id": agency_id}
    
    # Insere a Task
    query = text("""
        INSERT INTO "Task" (id, "agentId", type, payload, status, "createdAt", "updatedAt")
        VALUES (gen_random_uuid(), :agent_id, 'CHAT', :payload, 'PENDING', now(), now())
        RETURNING id
    """)
    task_id = session.execute(query, {"agent_id": agent_id, "payload": json.dumps(payload)}).fetchone()[0]
    session.commit()
    print(f"Task criada: {task_id}. Aguardando bloqueio...")

    # Polling para resultado
    for _ in range(15):
        time.sleep(2)
        res = session.execute(text('SELECT status, result, error FROM "Task" WHERE id = :id'), {"id": task_id}).fetchone()
        if res[0] == 'COMPLETED':
            result_str = str(res[1])
            if "Bloqueada" in result_str or "Limite" in result_str:
                print(f"🛡️ BLOQUEIO CONFIRMADO! O Billing Guard funcionou.")
                print(f"Mensagem: {res[1]['response']}")
                break
            else:
                print(f"✅ Execução Concluída (Inesperado para bloqueio!)")
                print(f"Resultado: {res[1]}")
                break
        elif res[0] == 'FAILED':
            print(f"❌ Task Falhou: {res[2]}")
            break
        print(f"Status: {res[0]}...")

    # Resetar para não quebrar a agência do usuário
    session.execute(text('UPDATE "Agency" SET "usageCount" = 0 WHERE id = :id'), {"id": agency_id})
    session.commit()
    session.close()

if __name__ == "__main__":
    test_billing()
