# 🌐 LIA CLAW SaaS — Admin Master & Agency Dashboard

Este é o Painel Administrativo central do ecossistema LIA CLAW, projetado para gerenciar múltiplas agências, agentes de IA e conectores de redes sociais em uma estrutura multilocatário (SaaS).

---

## 🛠️ Stack Tecnológica

- **Framework**: Next.js 15 (App Router)
- **Linguagem**: TypeScript
- **Estilização**: Tailwind CSS 4.0
- **Iconografia**: Lucide React
- **ORM**: Prisma (PostgreSQL / Supabase)
- **Auth**: Supabase Auth (Integrado)
- **Estética**: Premium Dark Mode com Glassmorphism

---

## 🏗️ Estrutura de Pastas

```
liaclaw-saas/
├── prisma/
│   └── schema.prisma           # Modelagem de dados Multi-Tenant
├── src/
│   ├── app/                    # Camada de Apresentação (Páginas)
│   │   ├── agencies/           # Gestão de Agências
│   │   ├── agents/             # Gestão de Agentes & Cérebro IA
│   │   ├── channels/           # Conectores Sociais (FB, Insta, Wpp)
│   │   └── page.tsx            # Dashboard Overview (Analytics)
│   ├── components/             # Reusable UI Components
│   └── lib/                    # Shared libraries (Prisma client, etc.)
└── .env                        # Configurações de Banco e APIs
```

---

## 📊 Modelagem de Dados SaaS

A arquitetura foi desenhada para escala:
1. **Agencies**: O locatário principal.
2. **Users**: Gerentes e administradores de agência.
3. **Agents**: Configurações de personalidade e prompt por agência.
4. **Channels**: Conexões com Telegram, WhatsApp, Instagram e Facebook.
5. **AI Providers**: Configuração de qual "Cérebro" cada agente usa (OpenAI, Claude, Groq, DeepSeek).

---

## 🚀 Como Iniciar

### 1. Instalar dependências
```bash
npm install
```

### 2. Configurar Banco de Dados
Certifique-se de que o `DATABASE_URL` no `.env` está apontando para o seu PostgreSQL/Supabase.

### 3. Sincronizar Prisma
```bash
npx prisma generate
npx prisma db push
```

### 4. Rodar em Desenvolvimento
```bash
npm run dev
```

O painel estará disponível em `http://localhost:3000`.

---

## 📅 Próximos Passos (Workflow)

1. **Autenticação**: Integrar Supabase Auth para login Master vs Agency.
2. **Conectores**: Criar as telas de vinculação de contas (OAuth Facebook/Instagram).
3. **API Real-time**: Implementar o recebimento de mensagens e repasse para o motor local.
4. **Billing**: Integrar Stripe para assinaturas de agências.
