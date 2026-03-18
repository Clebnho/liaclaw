import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Semeando ferramentas globais...')

  const tools = [
    { name: 'buscar_web', description: 'Pesquisa em tempo real na internet via DuckDuckGo.' },
    { name: 'executar_comando', description: 'Execução de roteiros e comandos no terminal local.' },
    { name: 'ler_pagina_web', description: 'Acessa e lê o conteúdo completo de sites.' },
    { name: 'resumo_documento', description: 'Analisa e extrai dados de PDF/Excel/Docs.' },
    { name: 'gerar_imagem', description: 'Cria artes e visualizações baseadas em IA.' },
    { name: 'whatsapp_envio', description: 'Permite que o agente envie mensagens proativas.' }
  ]

  for (const t of tools) {
    await prisma.tool.upsert({
      where: { name: t.name },
      update: {},
      create: t
    })
  }

  console.log('✅ Ferramentas prontas!')
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect())
