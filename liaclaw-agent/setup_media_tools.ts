import { prisma } from './src/lib/prisma';

async function setupMediaTools() {
    console.log("--- Configurando Ferramentas de Mídia no Banco de Dados ---");
    
    // 1. Criar as ferramentas se não existirem
    const tools = [
        { name: 'gerar_imagem', description: 'Gera imagens de alta qualidade via Fal.ai/Pollinations' },
        { name: 'gerar_video', description: 'Gera vídeos cinematográficos via Fal.ai AnimateDiff' }
    ];

    for (const tool of tools) {
        await prisma.tool.upsert({
            where: { name: tool.name },
            update: { description: tool.description },
            create: { name: tool.name, description: tool.description }
        });
        console.log(`✅ Tool: ${tool.name}`);
    }

    // 2. Vincular aos agentes "Orquestrador Master" de todas as agências
    const agents = await prisma.agent.findMany({
        where: {
            OR: [
                { role: { contains: 'Orquestrador' } },
                { name: { contains: 'Master' } }
            ]
        }
    });

    for (const agent of agents) {
        // Conectar ferramentas ao agente
        await prisma.agent.update({
            where: { id: agent.id },
            data: {
                tools: {
                    connect: tools.map(t => ({ name: t.name }))
                }
            }
        });
        console.log(`🔗 Ferramentas vinculadas ao Agente: ${agent.name} (${agent.id})`);
    }

    console.log("--- Configuração concluída! ---");
}

setupMediaTools();
