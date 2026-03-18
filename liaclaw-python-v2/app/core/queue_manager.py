import json
import os

class QueueManager:
    """
    Fallback Queue Manager: Como o RabbitMQ não está ativo,
    o enfileiramento agora ocorre via registro no Banco de Dados (Postgres).
    O Worker v3 consome desse banco automaticamente.
    """
    def __init__(self):
        print("[ℹ️ Queue] Operando em modo de Fallback (Persistência via Banco de Dados).")

    def publish_task(self, task_data: dict):
        # A tarefa já foi criada síncronamente pela Server Action do Next.js no Postgres.
        # Aqui no Python Gateway, nós apenas confirmamos o recebimento se necessário,
        # ou poderíamos forçar um registro extra se o fluxo fosse puramente Python.
        # No LIACLAW V2, o design é DB-First Tasks.
        print(f"[✅ Queue] Tarefa {task_data.get('task_id')} confirmada para processamento via Polling.")
        return True

queue_manager = QueueManager()
