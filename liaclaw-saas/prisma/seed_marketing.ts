
import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
  console.log('🚀 Iniciando seeding da estrutura de Marketing...')

  // 1. Criar Skills
  const skills = [
    { id: 'sk-open-files', name: 'Abrir arquivos', description: 'Abrir PDF, Excel, Word, CSV', content: 'Use ferramentas de sistema para ler o conteúdo de arquivos locais.' },
    { id: 'sk-fill-sheets', name: 'Preencher planilhas', description: 'Inserir dados em Excel/Google Sheets', content: 'Formate os dados em CSV ou use a API do Google Sheets para atualizar células.' },
    { id: 'sk-backup', name: 'Fazer backup', description: 'Copiar arquivos locais ou na nuvem', content: 'Crie cópias de segurança de arquivos importantes periodicamente.' },
    { id: 'sk-send-email', name: 'Enviar email', description: 'Mandar e-mails automatizados com anexos', content: 'Utilize o provedor de e-mail configurado para enviar notificações.' },
    { id: 'sk-collect-metrics', name: 'Coletar métricas', description: 'Puxar dados de redes sociais ou Google Ads', content: 'Acesse APIs de marketing para extrair KPIs e métricas de campanhas.' },
    { id: 'sk-schedule-posts', name: 'Agendar posts', description: 'Criar e agendar posts em plataformas de social media', content: 'Defina data e hora para publicações automáticas via API.' },
    { id: 'sk-gen-reports', name: 'Gerar relatório', description: 'Montar gráficos e dashboards de performance', content: 'Consolide dados coletados em um documento estruturado com insights.' },
    { id: 'sk-process-images', name: 'Processar imagens', description: 'Redimensionar, otimizar e inserir marca d’água', content: 'Utilize bibliotecas de edição de imagem para processamento em lote.' },
    { id: 'sk-ocr-reading', name: 'Leitura de documentos', description: 'Interpretar PDFs ou imagens via OCR', content: 'Extraia texto de arquivos não estruturados para processamento.' },
    { id: 'sk-notify-team', name: 'Notificar equipe', description: 'Enviar alertas via Slack ou WhatsApp', content: 'Envie mensagens rápidas para canais de comunicação da equipe.' },
  ]

  for (const skill of skills) {
    const { content, ...skillData } = skill as any
    await prisma.skill.upsert({
      where: { id: skill.id },
      update: skillData,
      create: skillData,
    })
  }

  // 2. Criar Tools
  const tools = [
    { id: 't-gdrive-api', name: 'API Google Drive', description: 'Upload, download e gestão de pastas na nuvem' },
    { id: 't-browser-auto', name: 'Selenium/Puppeteer', description: 'Automação de navegador para extração de dados' },
    { id: 't-gsheets-api', name: 'Google Sheets API', description: 'Manipulação direta de planilhas na nuvem' },
    { id: 't-file-manager', name: 'Gestão de Arquivos', description: 'Organização local: copiar, mover, renomear' },
    { id: 't-chart-gen', name: 'Gerador de Gráficos', description: 'Criação de dashboards e relatórios visuais' },
    { id: 't-image-editor', name: 'Editor de Imagens', description: 'Ferramenta PIL/ImageMagick para edição automatizada' },
    { id: 't-social-api', name: 'API Social Media', description: 'Integração com Meta, LinkedIn e Twitter' },
    { id: 't-email-api', name: 'API de E-mail', description: 'Serviço de disparo SMTP/API (Gmail/Outlook)' },
    { id: 't-db-connector', name: 'Conector de Banco de Dados', description: 'Acesso a bancos estruturados para histórico' },
  ]

  for (const tool of tools) {
    await prisma.tool.upsert({
      where: { id: tool.id },
      update: tool,
      create: { ...tool, updatedAt: new Date() },
    })
  }

  // 3. Criar Plugins
  const plugins = [
    { id: 'p-ocr-advanced', name: 'OCR advanced', description: 'Leitura profunda de documentos e imagens', version: '1.2.0' },
    { id: 'p-erp-sync', name: 'Integração ERP', description: 'Sincronização com sistemas financeiros', version: '1.0.5' },
    { id: 'p-omnichannel', name: 'WhatsApp/Telegram Bot', description: 'Envio de notificações e suporte via chat', version: '3.0.0' },
    { id: 'p-ai-copywriter', name: 'AI Copywriting', description: 'Geração de textos de anúncios otimizados', version: '2.4.0' },
    { id: 'p-ai-ads-analyst', name: 'AI Metrics Analyst', description: 'Análise preditiva de falhas em campanhas', version: '1.1.0' },
    { id: 'p-benchmarking', name: 'Monitor de Concorrência', description: 'Acompanhamento de anúncios e promoções rivais', version: '0.9.0' },
    { id: 'p-image-rec', name: 'Visão Computacional', description: 'Detecção de logos e produtos em fotos', version: '1.5.0' },
    { id: 'p-format-conv', name: 'Conversor Universal', description: 'Troca de formatos: PDF->Excel, CSV->JSON', version: '2.0.1' },
  ]

  for (const plugin of plugins) {
    await prisma.plugin.upsert({
      where: { id: plugin.id },
      update: plugin,
      create: { ...plugin, config: {} },
    })
  }

  // 4. Garantir que o Provider existe
  const provider = await prisma.aIProvider.upsert({
    where: { id: 'agent-lia-ai-provider' },
    update: {},
    create: {
      id: 'agent-lia-ai-provider',
      type: 'GROQ',
      name: 'Groq (SaaS)',
      model: 'llama-3.3-70b-versatile',
      apiKey: process.env.GROQ_API_KEY || 'default_key'
    }
  })

  // 5. Criar Agência de Marketing de Exemplo
  const agency = await prisma.agency.upsert({
    where: { id: 'agency-marketing-pro' },
    update: {
        allowedTools: { connect: tools.map(t => ({ id: t.id })) },
        allowedSkills: { connect: skills.map(s => ({ id: s.id })) },
        allowedPlugins: { connect: plugins.map(p => ({ id: p.id })) },
    },
    create: {
      id: 'agency-marketing-pro',
      name: 'Marketing Pro SaaS',
      slug: 'marketing-pro',
      allowedTools: { connect: tools.map(t => ({ id: t.id })) },
      allowedSkills: { connect: skills.map(s => ({ id: s.id })) },
      allowedPlugins: { connect: plugins.map(p => ({ id: p.id })) },
    }
  })

  // 6. Criar Orquestrador da Agência
  const orchestrator = await prisma.agent.upsert({
    where: { id: 'agent-mkt-master' },
    update: {
      tools: { connect: [{ id: 'delegar_tarefa' }, { id: 't-browser-auto' }] }
    },
    create: {
      id: 'agent-mkt-master',
      name: 'Orquestrador Master',
      role: 'Diretor de Marketing AI',
      prompt: 'Você é o Diretor de Marketing da Agência. Sua função é receber pedidos complexos do cliente, dividir em sub-tarefas e delegar para seus sub-agentes especialistas (Financeiro, Criativo, BI, etc). Revise SEMPRE o trabalho deles antes de responder ao cliente. Use "delegar_tarefa" para mandar ordens.',
      agencyId: agency.id,
      aiProviderId: provider.id,
      tools: { connect: [{ id: 'delegar_tarefa' }, { id: 't-browser-auto' }] }
    }
  })

  // 7. Criar Sub-Agentes
  const subAgentsData = [
    {
      id: 'sub-mkt-finance',
      name: 'Sub-Agente Financeiro',
      role: 'Gestor de Faturamento',
      prompt: 'Você cuida de faturamento e relatórios financeiros. Use planilhas e ferramentas de ERP para manter tudo em dia.',
      skills: ['sk-fill-sheets', 'sk-gen-reports', 'sk-send-email'],
      tools: ['t-gsheets-api', 't-email-api']
    },
    {
      id: 'sub-mkt-exec',
      name: 'Sub-Agente Marketing',
      role: 'Growth Hacker',
      prompt: 'Você gerencia campanhas e analisa performance. Foco em métricas e criação de posts.',
      skills: ['sk-collect-metrics', 'sk-schedule-posts', 'sk-gen-reports'],
      tools: ['t-social-api', 't-chart-gen'],
      plugins: ['p-ai-copywriter']
    },
    {
      id: 'sub-mkt-support',
      name: 'Sub-Agente Atendimento',
      role: 'Customer Success AI',
      prompt: 'Você automatiza suporte e notificações de clientes.',
      skills: ['sk-send-email', 'sk-notify-team', 'sk-ocr-reading'],
      tools: ['t-email-api'],
      plugins: ['p-omnichannel', 'p-ocr-advanced']
    },
    {
      id: 'sub-mkt-bi',
      name: 'Sub-Agente Pesquisa & BI',
      role: 'Analista de Dados',
      prompt: 'Você analisa o mercado e a concorrência usando automação de browser.',
      skills: ['sk-collect-metrics', 'sk-gen-reports'],
      tools: ['t-browser-auto', 't-chart-gen'],
      plugins: ['p-benchmarking']
    },
    {
      id: 'sub-mkt-creative',
      name: 'Sub-Agente Criativo',
      role: 'Designer & Copywriter AI',
      prompt: 'Você cria artes e textos, agendando-os conforme necessário.',
      skills: ['sk-process-images', 'sk-schedule-posts'],
      tools: ['t-image-editor', 't-social-api'],
      plugins: ['p-ai-copywriter']
    },
    {
      id: 'sub-mkt-auto',
      name: 'Sub-Agente Automação Geral',
      role: 'DevOps da Agência',
      prompt: 'Você mantém os backups e a organização de arquivos em dia.',
      skills: ['sk-backup', 'sk-open-files'],
      tools: ['t-gdrive-api', 't-file-manager'],
      plugins: ['p-format-conv']
    }
  ]

  for (const sub of subAgentsData) {
    await prisma.agent.upsert({
      where: { id: sub.id },
      update: {
        skills: { connect: sub.skills.map(id => ({ id })) },
        tools: { connect: sub.tools.map(id => ({ id })) },
        plugins: sub.plugins ? { connect: sub.plugins.map(id => ({ id })) } : undefined
      },
      create: {
        id: sub.id,
        name: sub.name,
        role: sub.role,
        prompt: sub.prompt,
        agencyId: agency.id,
        parentAgentId: orchestrator.id,
        aiProviderId: provider.id,
        skills: { connect: sub.skills.map(id => ({ id })) },
        tools: { connect: sub.tools.map(id => ({ id })) },
        plugins: sub.plugins ? { connect: sub.plugins.map(id => ({ id })) } : undefined
      }
    })
  }

  console.log('✅ Estrutura de Marketing criada com sucesso!')
}

main()
  .catch(e => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
