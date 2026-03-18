# 🤖 LIA CLAW — Agente Pessoal de IA Local

> Agente pessoal de Inteligência Artificial que roda **100% localmente** no seu desktop, controlado exclusivamente via **Telegram**.

---

## ✨ Funcionalidades

- **🧠 Multi-LLM**: Suporte a Gemini, DeepSeek e Groq com fallback automático
- **💬 Interface Telegram**: Polling persistente via Grammy — sem servidor web
- **🔄 ReAct Agent Loop**: Padrão Thought → Action → Observation → Answer
- **📚 Skills em Hot-Reload**: Novos plugins sem reiniciar o processo
- **💾 Memória Persistente**: SQLite local com janela de contexto configurável
- **🔧 Ferramentas**: Criar/ler arquivos, busca web, data/hora
- **🛡️ Whitelist Estrita**: Apenas usuários autorizados via User ID do Telegram

---

## 🏗️ Arquitetura

```
src/
├── index.ts                    # Entry point — startup e comandos
├── types/
│   └── index.ts                # Interfaces e tipos centrais
├── core/
│   ├── AgentLoop.ts            # Motor ReAct (Thought→Action→Observation)
│   └── AgentController.ts     # Facade principal do sistema
├── providers/
│   ├── GeminiProvider.ts       # Provider Google Gemini
│   ├── DeepSeekProvider.ts     # Provider DeepSeek
│   ├── GroqProvider.ts         # Provider Groq (Llama)
│   └── ProviderFactory.ts      # Factory com cache e fallback
├── memory/
│   ├── database.ts             # Singleton SQLite (WAL mode)
│   ├── ConversationRepository.ts
│   ├── MessageRepository.ts
│   └── MemoryManager.ts        # Facade de persistência
├── skills/
│   ├── SkillLoader.ts          # Hot-reload de skills do FS
│   ├── SkillRouter.ts          # Roteamento via LLM (Passo Zero)
│   └── SkillExecutor.ts        # Orchestrador do pipeline de skills
├── tools/
│   ├── BaseTool.ts             # Classe abstrata base
│   ├── ToolRegistry.ts         # Registry dinâmico de ferramentas
│   ├── FileWriterTool.ts       # Criar arquivos locais
│   ├── FileReaderTool.ts       # Ler arquivos locais
│   ├── WebSearchTool.ts        # Busca DuckDuckGo
│   └── DateTimeTool.ts         # Data/hora atual
└── handlers/
    ├── TelegramInputHandler.ts  # Whitelist + captura de input
    └── TelegramOutputHandler.ts # Strategy: text/chunks/file

.agents/
└── skills/
    ├── prd-manager/SKILL.md     # Skill: Criar PRDs
    ├── code-reviewer/SKILL.md   # Skill: Code Review
    ├── task-planner/SKILL.md    # Skill: Planejar projetos
    └── architecture-designer/SKILL.md # Skill: Design de arquitetura
```

---

## 🚀 Instalação e Configuração

### Pré-requisitos
- Node.js v20+ (LTS)
- npm
- Conta do Telegram e Bot Token (via [@BotFather](https://t.me/BotFather))
- Chave de API do Gemini, DeepSeek ou Groq

### 1. Instalar dependências

```bash
npm install
```

### 2. Configurar variáveis de ambiente

```bash
cp .env.example .env
```

Edite o `.env`:

```env
# Telegram
TELEGRAM_BOT_TOKEN=seu_token_aqui
TELEGRAM_ALLOWED_USER_IDS=seu_user_id_aqui

# LLM (configure pelo menos um)
GEMINI_API_KEY=sua_chave_gemini
DEEPSEEK_API_KEY=sua_chave_deepseek
GROQ_API_KEY=sua_chave_groq

# Provider ativo
ACTIVE_PROVIDER=gemini

# Configurações do agente
MAX_ITERATIONS=5
MEMORY_WINDOW_SIZE=20
```

> **Como obter seu Telegram User ID:**
> Envie uma mensagem para [@userinfobot](https://t.me/userinfobot) no Telegram.

### 3. Iniciar em modo desenvolvimento

```bash
npm run dev
```

### 4. Build para produção

```bash
npm run build
npm start
```

---

## 📚 Sistema de Skills

Skills são plugins em Markdown que adicionam capacidades especializadas ao agente **sem reinicialização**.

### Criar uma nova Skill

1. Crie uma pasta em `.agents/skills/minha-skill/`
2. Crie o arquivo `SKILL.md` com frontmatter YAML:

```markdown
---
name: minha-skill
description: Descrição curta do que esta skill faz (usada pelo roteador LLM)
triggers:
  - "palavra chave 1"
  - "palavra chave 2"
---

# Skill: Minha Skill

## Instruções de Comportamento
[Instruções detalhadas para o LLM quando esta skill estiver ativa]
```

3. A skill será carregada automaticamente na próxima mensagem (hot-reload!)

### Skills incluídas

| Skill | Descrição |
|-------|-----------|
| `prd-manager` | Cria documentos PRD profissionais |
| `code-reviewer` | Revisa código com análise de bugs, segurança e qualidade |
| `task-planner` | Cria planos de projeto detalhados |
| `architecture-designer` | Cria ADRs e diagramas de arquitetura |

---

## 🔧 Ferramentas Disponíveis

| Ferramenta | Descrição |
|------------|-----------|
| `escrever_arquivo` | Cria/sobrescreve arquivos locais |
| `ler_arquivo` | Lê conteúdo de arquivos locais (max 100KB) |
| `buscar_web` | Busca na web via DuckDuckGo |
| `data_hora_atual` | Retorna data/hora atual (Brasília) |

### Adicionar uma nova ferramenta

```typescript
// src/tools/MinhaTool.ts
import { BaseTool } from './BaseTool';
import { ToolResult } from '../types';

export class MinhaTool extends BaseTool {
  public readonly name = 'minha_tool';
  public readonly description = 'O que ela faz';
  public readonly parametersSchema = {
    param: { type: 'string', description: 'Descrição', required: true }
  };

  public async execute(args: Record<string, unknown>): Promise<ToolResult> {
    const param = args.param as string;
    // Lógica aqui...
    return { output: 'Resultado' };
  }
}
```

Registre em `AgentController.ts`:
```typescript
registry.register(new MinhaTool());
```

---

## ⚙️ Comandos do Telegram

| Comando | Descrição |
|---------|-----------|
| `/start` | Mensagem de boas-vindas |
| `/reset` | Limpa o histórico de conversa |
| `/status` | Provider ativo e configurações |
| `/ajuda` | Lista todos os comandos e ferramentas |

---

## 🛡️ Segurança

- **Whitelist**: Apenas User IDs listados em `TELEGRAM_ALLOWED_USER_IDS` têm acesso
- **Silêncio para não-autorizados**: O bot não responde a mensagens de fora da whitelist
- **Path sanitization**: Tools de arquivo validam e sanitizam caminhos
- **Limite de tamanho**: FileReader rejeita arquivos maiores que 100KB
- **MAX_ITERATIONS**: Previne loops infinitos e gastos excessivos de API

---

## 📊 Design Patterns Utilizados

| Pattern | Onde | Para quê |
|---------|------|----------|
| **Facade** | `AgentController`, `MemoryManager` | Simplificar interfaces complexas |
| **Factory** | `ProviderFactory` | Instanciar LLM providers com fallback |
| **Repository** | `ConversationRepository`, `MessageRepository` | Abstrair acesso ao SQLite |
| **Singleton** | `DatabaseSingleton` | Conexão única com o banco |
| **Strategy** | `TelegramOutputHandler` | Decidir forma de envio (text/chunks/file) |
| **Registry** | `ToolRegistry` | Registro dinâmico de ferramentas |

---

## 📄 Licença

MIT — Use, modifique e distribua livremente.

---

*Construído com ❤️ para operar 100% local, com privacidade total e custo zero de infraestrutura.*
