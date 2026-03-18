import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const WORKFLOWS = [
  {
    name: 'Qualificação de Lead Inteligente',
    description: 'Filtra leads por perfil e interesse imobiliário automaticamente.',
    category: 'LEAD_MANAGEMENT' as any,
    icon: 'UserCheck',
    color: 'blue',
    isSystem: true,
    nodes: [], edges: [],
  },
  {
    name: 'Agendamento de Visita VIP',
    description: 'Coordena agenda de corretores e clientes para visitas presenciais.',
    category: 'SALES' as any,
    icon: 'CalendarCheck',
    color: 'emerald',
    isSystem: true,
    nodes: [], edges: [],
  },
  {
    name: 'Nutrição de Relacionamento (CRM)',
    description: 'Mantém o lead engajado com conteúdos personalizados no funil.',
    category: 'CRM' as any,
    icon: 'Shuffle',
    color: 'amber',
    isSystem: true,
    nodes: [], edges: [],
  },
  {
    name: 'Campanha de Tráfego Pago',
    description: 'Monitora conversões e ajusta automação de resposta conforme origem.',
    category: 'MARKETING' as any,
    icon: 'Zap',
    color: 'violet',
    isSystem: true,
    nodes: [], edges: [],
  },
  {
    name: 'Otimização de Conversão (Growth)',
    description: 'Testes A/B automáticos em fluxos de mensagens para maximizar leads.',
    category: 'GROWTH' as any,
    icon: 'Flame',
    color: 'orange',
    isSystem: true,
    nodes: [], edges: [],
  },
  {
    name: 'Automação de Redes Sociais',
    description: 'Responde comentários e DMs direcionando para o funil de vendas.',
    category: 'SOCIAL_MEDIA' as any,
    icon: 'Heart',
    color: 'pink',
    isSystem: true,
    nodes: [], edges: [],
  },
  {
    name: 'SEO & Produção de Conteúdo',
    description: 'Sugere pautas e otimiza descrições de imóveis para os portais.',
    category: 'SEO' as any,
    icon: 'Search',
    color: 'indigo',
    isSystem: true,
    nodes: [], edges: [],
  },
  {
    name: 'Atendimento Operacional FAQ',
    description: 'Assistente 24/7 para dúvidas sobre contratos e processos.',
    category: 'OPERATIONS' as any,
    icon: 'Clock',
    color: 'cyan',
    isSystem: true,
    nodes: [], edges: [],
  },
  {
    name: 'Planejamento Estratégico AI',
    description: 'Consolida dados de mercado para tomada de decisão da diretoria.',
    category: 'STRATEGY' as any,
    icon: 'Target',
    color: 'slate',
    isSystem: true,
    nodes: [], edges: [],
  },
  {
    name: 'Fidelização Pós-Venda',
    description: 'Acompanha o cliente após a entrega das chaves.',
    category: 'POST_SALE' as any,
    icon: 'Heart',
    color: 'rose',
    isSystem: true,
    nodes: [], edges: [],
  },
  {
    name: 'Suporte Técnico e Chamados',
    description: 'Abertura e triagem de chamados técnicos de manutenção.',
    category: 'SUPPORT' as any,
    icon: 'AlertTriangle',
    color: 'red',
    isSystem: true,
    nodes: [], edges: [],
  },
  {
    name: 'Dashboard de Inteligência (BI)',
    description: 'Geração automática de relatórios de performance por canal.',
    category: 'ANALYTICS' as any,
    icon: 'BarChart3',
    color: 'violet',
    isSystem: true,
    nodes: [], edges: [],
  },
]

async function main() {
  console.log('🔄 Re-seeding refined workflows...')
  await prisma.workflow.deleteMany({ where: { isSystem: true } })

  for (const wf of WORKFLOWS) {
    await prisma.workflow.create({
      data: {
        ...wf,
        nodes: wf.nodes as any,
        edges: wf.edges as any,
      }
    })
    console.log(`  ✅ "${wf.name}" criado (${wf.category})`)
  }

  console.log(`\n🎉 ${WORKFLOWS.length} workflows processados!`)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
