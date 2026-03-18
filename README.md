# LIA CLAW — Sistema de Agentes AI e SaaS Pro

**LIA CLAW** é uma solução completa para orquestração de agentes de IA, automação e gestão de marketing, projetada para escalar operações de agências e empresas de alta performance.

---

## 🏗️ Arquitetura do Sistema

O projeto está estruturado em módulos independentes que trabalham em harmonia:

### 1. [liaclaw-saas](./liaclaw-saas)
O centro de comando visual do sistema.
- **Stack:** Next.js (App Router), Tailwind CSS, Lucide React.
- **Funcionalidades:** Dashboard de controle, gestão multi-tenant (agências), editor de blueprints de agentes e monitoramento de logs.
- **Porta Padrão:** `3002`

### 2. [liaclaw-agent](./liaclaw-agent)
O motor de execução local e interface Telegram.
- **Stack:** Node.js, TypeScript, Grammy SDK.
- **Funcionalidades:** Bot do Telegram integrado, execução de "tools" locais (escrita/leitura de arquivos, busca web), conexão direta com o Postgres/Supabase.
- **Destaque:** Monitoramento de filas de tarefas e execução autônoma de comandos.

### 3. [liaclaw-python-v2](./liaclaw-python-v2)
O cérebro estratégico e processamento avançado.
- **Stack:** Python 3.10+, FastAPI, Typer.
- **Funcionalidades:** Orquestração complexa de múltiplos agentes (Maestro Pattern), processamento assíncrono de tarefas pesadas e integração com diversos LLMs (Groq, OpenAI, Gemini).

### 4. [prompts-main](./prompts-main)
Base de conhecimento e especificações.
- Contém os PRDs, especificações de ferramentas e os prompts estruturados que definem o comportamento dos agentes.

---

## 🚀 Como Iniciar

### Modo Rápido (Recomendado)
Para subir o sistema completo (Dashboard + Agente) utilize o script automatizado:

```bash
bash start.sh
```

### Comandos de Gestão (PM2)
O sistema utiliza **PM2** para garantir alta disponibilidade:
- `pm2 status` — Ver estado de todos os serviços.
- `pm2 logs` — Ver atividade em tempo real.
- `pm2 stop all` — Parar todos os processos.
- `pm2 restart all` — Reiniciar o ecossistema.

---

## 🛠️ Configuração Individual

Caso prefira rodar os módulos manualmente:

#### **Frontend (SaaS):**
```bash
cd liaclaw-saas
npm install
npm run dev
```

#### **Agente (Node.js):**
```bash
cd liaclaw-agent
npm install
npm run dev
```

#### **Backend (Python):**
```bash
cd liaclaw-python-v2
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --port 8000
```

---

## 🔒 Segurança e Environment
Cada pasta possui seu próprio arquivo `.env` para configurações específicas (API Keys, URLs de Banco de Dados). **Nunca commit seus arquivos `.env` reais.**

---

© 2026 LIA CLAW — Todos os direitos reservados.
