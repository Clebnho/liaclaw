import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Verificando Agências...')

  let agency = await prisma.agency.findFirst()

  if (!agency) {
    console.log('🏗️ Criando Agência Padrão...')
    agency = await prisma.agency.create({
      data: {
        name: 'Lia Claw matriz',
        slug: 'matriz',
      }
    })
    console.log('✅ Agência criada:', agency.name)
  } else {
    console.log('✨ Agência já existe:', agency.name)
  }

  // Verificar se ferramentas existem (já rodamos o seed_tools, mas garante)
  const toolCount = await prisma.tool.count()
  console.log(`🛠️ Total de ferramentas no banco: ${toolCount}`)
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect())
