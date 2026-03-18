import subprocess
import os
import signal
import time
import sys

# Caminhos dos processos
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
LOG_DIR = "/tmp/liaclaw_logs"
BACKEND_LOG = f"{LOG_DIR}/backend.log"
WORKER_LOG = f"{LOG_DIR}/worker.log"

if not os.path.exists(LOG_DIR):
    os.makedirs(LOG_DIR)

def kill_existing():
    """Mata processos antigos do LIACLAW"""
    print("[🛡️ Control] Limpando processos antigos...")
    subprocess.run("ps aux | grep 'app.main:app' | grep -v grep | awk '{print $2}' | xargs kill -9 2>/dev/null || true", shell=True)
    subprocess.run("ps aux | grep 'app/worker.py' | grep -v grep | awk '{print $2}' | xargs kill -9 2>/dev/null || true", shell=True)

def start_backend():
    print(f"[🚀 Control] Iniciando Backend na porta 8000... (Log: {BACKEND_LOG})")
    with open(BACKEND_LOG, "a") as log:
        return subprocess.Popen(
            [sys.executable, "-m", "uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "1"],
            stdout=log, stderr=log, cwd=BASE_DIR
        )

def start_worker():
    print(f"[👷 Control] Iniciando Worker Pro Max... (Log: {WORKER_LOG})")
    with open(WORKER_LOG, "a") as log:
        return subprocess.Popen(
            [sys.executable, "app/worker.py"],
            stdout=log, stderr=log, cwd=BASE_DIR
        )

def monitor():
    kill_existing()
    backend = start_backend()
    worker = start_worker()
    
    print("[✅ Control] Sistema LIA CLAW em execução. Monitorando...")
    
    try:
        while True:
            time.sleep(10)
            if backend.poll() is not None:
                print("[⚠️ Control] Backend caiu! Reiniciando...")
                backend = start_backend()
            if worker.poll() is not None:
                print("[⚠️ Control] Worker caiu! Reiniciando...")
                worker = start_worker()
    except KeyboardInterrupt:
        print("[🛑 Control] Encerrando processos...")
        backend.terminate()
        worker.terminate()

if __name__ == "__main__":
    monitor()
