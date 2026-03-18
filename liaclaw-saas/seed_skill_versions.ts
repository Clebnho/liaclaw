import { prisma } from './src/lib/prisma'

async function seedSkillVersions() {
  console.log('🚀 Iniciando seeding de SkillVersions...')

  const skills = await prisma.skill.findMany()
  
  const skillPrompts: Record<string, string> = {
    'sk-open-files': 'INSTRUÇÃO TÉCNICA: Utilize a biblioteca OS do Python para localizar o arquivo no caminho especificado. Valide a extensão antes de carregar o buffer na memória.',
    'sk-fill-sheets': 'INSTRUÇÃO TÉCNICA: Use Openpyxl. Localize a aba correspondente, identifique a última linha preenchida e insira os dados mantendo a formatação das bordas e fontes.',
    'sk-backup': 'INSTRUÇÃO TÉCNICA: Comprima o diretório /data em um arquivo .zip com timestamp. Mova para a pasta /backups e mantenha apenas as últimas 5 versões.',
    'sk-send-email': 'INSTRUÇÃO TÉCNICA: Conecte via SMTP. O corpo deve ser HTML responsivo. Anexe o relatório em PDF se o gatilho for "Relatório Semanal".',
    'sk-collect-metrics': 'INSTRUÇÃO TÉCNICA: Acesse as APIs do Google Ads e Meta. Capture cliques, impressões e CTR. Calcule a variação percentual (WoW).',
    'sk-schedule-posts': 'INSTRUÇÃO TÉCNICA: Verifique o calendário editorial. Poste no horário de pico (18:00 BRT) se a média de engajamento da última hora for > 5%.',
    'sk-gen-reports': 'INSTRUÇÃO TÉCNICA: Consolide os dados do BI. Gere um dashboard executivo em PDF com gráficos de barras para ROI e pizza para divisão de canais.',
    'sk-process-images': 'INSTRUÇÃO TÉCNICA: Use a biblioteca Pillow. Redimensione para 1080x1080, aplique um filtro suave de nitidez e salve em WebP para otimização.',
    'sk-ocr-reading': 'INSTRUÇÃO TÉCNICA: Utilize Tesseract. Converta a imagem para escala de cinza, aumente o contraste e extraia o texto estruturado em JSON.',
    'sk-notify-team': 'INSTRUÇÃO TÉCNICA: Envie webhook para o canal do Slack da equipe. Use blocos de cores: Vermelho para Erros, Verde para Sucesso.'
  }

  for (const skill of skills) {
    const prompt = skillPrompts[skill.id] || `Instrução padrão para execução da skill ${skill.name}.`
    
    // Verifica se já existe para não duplicar
    const existing = await prisma.skillVersion.findFirst({
      where: { skillId: skill.id }
    })

    if (!existing) {
      await prisma.skillVersion.create({
        data: {
          skillId: skill.id,
          version: '1.0.0',
          prompt: prompt
        }
      })
      console.log(`✅ Adicionada Versão 1.0.0 para: ${skill.name}`)
    }
  }

  console.log('✨ SkillVersions populadas com sucesso!')
}

seedSkillVersions()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
