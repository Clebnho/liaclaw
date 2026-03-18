from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
import os
from dotenv import load_dotenv

# --- Database Version 2.1 ---
# Carrega variáveis do .env (DATABASE_URL)
load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    print("[⚠️ Database] DATABASE_URL não encontrada no .env")

# Ajuste para garantir driver síncrono (psycopg2) se vier asyncpg no .env
if DATABASE_URL and "asyncpg" in DATABASE_URL:
    DATABASE_URL = DATABASE_URL.replace("asyncpg", "psycopg2")

# Configuração do Engine
engine = create_engine(DATABASE_URL)

# Fábrica de Sessões
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def update_task_status(task_id, status, result=None, error=None):
    """Atualiza o status e resultado de uma Task no banco via SQLAlchemy RAW SQL"""
    import json
    session = SessionLocal()
    try:
        # Prepara o JSON do resultado de forma segura
        json_result = json.dumps(result) if result else None
        
        query = text("""
            UPDATE "Task"
            SET status = :status, 
                result = :result, 
                error = :error,
                "updatedAt" = NOW()
            WHERE id = :id
        """)
        session.execute(query, {
            "status": status,
            "result": json_result,
            "error": error,
            "id": task_id
        })
        session.commit()
    except Exception as e:
        print(f"[❌ Database Update Error] {e}")
        session.rollback()
    finally:
        session.close()

print("[🛡️ Database] SQLAlchemy Engine configurado.")
