// ============================================================
//  LIA CLAW — Entry Point
//  src/index.ts
// ============================================================

import dotenv from 'dotenv';
dotenv.config();

import { Bot } from 'grammy';
import { AgentController } from './core/AgentController';
import { WhitelistGuard, setupInputHandler } from './handlers/TelegramInputHandler';
import { TelegramOutputHandler } from './handlers/TelegramOutputHandler';
import { DatabaseSingleton } from './memory/database';
import { SaaSTaskListener } from './core/SaaSTaskListener';
import { LocalTaskListener } from './core/LocalTaskListener';
import { DailyScheduler } from './core/DailyScheduler';

// ============================================================
//  Validação de Configuração
// ============================================================

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;

if (!BOT_TOKEN || BOT_TOKEN === 'your_telegram_bot_token_here') {
    console.error('❌ FATAL: TELEGRAM_BOT_TOKEN não configurado no arquivo .env');
    console.error('📝 Copie o .env.example para .env e preencha as variáveis.');
    process.exit(1);
}

// ============================================================
//  Banner de Inicialização
// ============================================================

console.log(`
╔══════════════════════════════════════════════════════════╗
║                                                          ║
║   ██╗     ██╗ █████╗      ██████╗██╗      █████╗ ██╗    ║
║   ██║     ██║██╔══██╗    ██╔════╝██║     ██╔══██╗██║    ║
║   ██║     ██║███████║    ██║     ██║     ███████║██║    ║
║   ██║     ██║██╔══██║    ██║     ██║     ██╔══██║██║    ║
║   ███████╗██║██║  ██║    ╚██████╗███████╗██║  ██║██║    ║
║   ╚══════╝╚═╝╚═╝  ╚═╝     ╚═════╝╚══════╝╚═╝  ╚═╝╚═╝    ║
║                                                          ║
║          Agente Pessoal de IA — Operação Local           ║
║          Versão 1.0.0 | Provider: ${(process.env.ACTIVE_PROVIDER || 'gemini').padEnd(22)}║
╚══════════════════════════════════════════════════════════╝
`);

// ============================================================
//  Inicialização do Sistema
// ============================================================

// Registro de bots ativos para shutdown gracioso
const activeBots: Map<string, Bot> = new Map();

async function main(): Promise<void> {
    // Inicializa o banco de dados (Singleton)
    DatabaseSingleton.getInstance();

    // Instancia o controlador principal
    const controller = new AgentController();

    // Verifica identidade no SaaS
    const agentId = process.env.AGENT_ID;
    if (agentId) {
        const { prisma } = await import('./lib/prisma');
        const agent = await prisma.agent.findUnique({ where: { id: agentId } });
        if (agent) {
            console.log(`[👤 Identidade] Carregado: "${agent.name}" (${agent.role})`);
        } else {
            console.warn(`[⚠️ Aviso] Agent ID "${agentId}" não encontrado no SaaS. Rodando em modo Master.`);
        }
    }

    // Configura a whitelist de usuários
    const guard = new WhitelistGuard();

    // === NOVO: Inicializa os Listeners do SaaS (Supabase e Local) ===
    const saasListener = new SaaSTaskListener(controller);
    saasListener.start();

    const localListener = new LocalTaskListener(controller);
    localListener.start();

    // === NOVO: Agendador Diário (Manus AI às 8:00) ===
    // Inicializa o bot master apenas para o scheduler se ele não estiver no banco
    const masterBot = new Bot(BOT_TOKEN!);
    const scheduler = new DailyScheduler(masterBot);
    scheduler.start();

    // === NOVO: Carregamento Dinâmico de Canais (Multi-Bot) ===
    const { prisma } = await import('./lib/prisma');
    const channels = await prisma.channel.findMany({
        where: { type: 'TELEGRAM', isActive: true },
        include: { agent: true }
    });

    console.log(`[🚀 Canais] Carregando ${channels.length} canais do banco de dados...`);

    for (const channel of channels) {
        const config = channel.config as any;
        const token = config.botToken || config.token;

        if (!token) {
            console.error(`[❌ Canal] Canal "${channel.name}" não tem token configurado.`);
            continue;
        }

        if (token === BOT_TOKEN) {
            console.log(`[⚠️ Canal] Ignorando canal SaaS "${channel.name}" pois usa o token do Master Admin.`);
            continue;
        }

        try {
            if (activeBots.has(token)) {
                console.log(`[⚠️ Canal] Bot para canal "${channel.name}" já está em execução.`);
                continue;
            }

            const channelBot = new Bot(token);
            activeBots.set(token, channelBot);
            
            setupInputHandler(channelBot, guard, async (userId, text, ctx) => {
                await TelegramOutputHandler.sendTyping(ctx);
                try {
                    const response = await controller.processMessage(
                        `tg-${userId}`, 
                        text, 
                        channel.agentId || undefined,
                        async (status) => {
                            await ctx.reply(`⏳ _${status}_`, { parse_mode: 'Markdown' });
                        }
                    );
                    await TelegramOutputHandler.send(ctx, response);
                } catch (error) {
                    console.error(`[❌ Canal ${channel.name}] Erro:`, (error as Error).message);
                    await TelegramOutputHandler.sendError(ctx, 'Erro ao processar mensagem.');
                }
            }, channel.id);

            channelBot.start({
                onStart: (info) => console.log(`[🤖 Multi-Bot] Canal "${channel.name}" ativo como @${info.username}`)
            }).catch(e => {
                console.error(`[❌ Multi-Bot] Falha no canal ${channel.name}:`, e.message);
                activeBots.delete(token);
            });

        } catch (e) {
            console.error(`[❌ Canal] Erro ao inicializar "${channel.name}":`, (e as Error).message);
        }
    }

    // === Fallback: Bot Master do .env (Se configurado e não estiver nos canais) ===
    if (BOT_TOKEN && !activeBots.has(BOT_TOKEN)) {
        setupCommands(masterBot, controller, guard);
        setupInputHandler(masterBot, guard, async (userId, text, ctx) => {
            await TelegramOutputHandler.sendTyping(ctx);
            try {
                const response = await controller.processMessage(
                    userId, 
                    text, 
                    undefined,
                    async (status) => {
                        await ctx.reply(`⏳ _${status}_`, { parse_mode: 'Markdown' });
                    }
                );
                await TelegramOutputHandler.send(ctx, response);
                } catch (error) {
                    console.error('[❌ Master] Erro critico ao processar:', error);
                    await TelegramOutputHandler.sendError(ctx, 'Erro interno e o sistema tentará processar novamente.');
                }
        });
        
        activeBots.set(BOT_TOKEN, masterBot);

        const startMasterBot = async () => {
            try {
                // Aguarda 5 segundos antes de iniciar o Master para garantir que instâncias 
                // anteriores liberaram a sessão no Telegram
                console.log(`[👑 Master] Aguardando 5s para iniciar @${(await masterBot.api.getMe()).username}...`);
                await new Promise(resolve => setTimeout(resolve, 5000));

                await masterBot.start({
                    onStart: (info) => console.log(`[👑 Master] Bot @${info.username} ativo em modo Bypass.`)
                });
            } catch (error: any) {
                if (error.message.includes('Conflict')) {
                    console.warn(`[⚠️ Master] Conflito detectado (409). Outra instância pode estar rodando. Tentando novamente em 15s...`);
                    // Se houver conflito, tentamos parar o bot localmente antes de re-tentar
                    try { await masterBot.stop(); } catch {}
                } else {
                    console.error(`[❌ Master] Falha ao iniciar bot: ${error.message}.`);
                }
                setTimeout(startMasterBot, 15000);
            }
        };

        startMasterBot();
    }
}

// ============================================================
//  Configuração de Comandos
// ============================================================

function setupCommands(
    bot: Bot,
    controller: AgentController,
    guard: WhitelistGuard
): void {
    // /start — Mensagem de boas-vindas
    bot.command('start', async (ctx) => {
        const userId = ctx.from?.id;
        if (!userId || !(await guard.isAllowed(userId))) return;

        await ctx.reply(
            `👋 *Olá! Sou o LIA CLAW.*\n\n` +
            `Sou seu assistente pessoal de IA, rodando 100% localmente no seu desktop.\n\n` +
            `*Comandos disponíveis:*\n` +
            `/start — Mensagem de boas-vindas\n` +
            `/reset — Limpa o histórico de conversa\n` +
            `/status — Checar status do agente\n` +
            `/ajuda — Lista de comandos\n\n` +
            `Pode me enviar sua pergunta ou comando! 🚀`,
            { parse_mode: 'Markdown' }
        );
    });

    // /reset — Limpa o contexto de conversa
    bot.command('reset', async (ctx) => {
        const userId = ctx.from?.id;
        if (!userId || !(await guard.isAllowed(userId))) return;

        controller.resetUserContext(userId.toString());
        await ctx.reply('🔄 *Contexto limpo!* Começando uma nova conversa...', {
            parse_mode: 'Markdown',
        });
    });

    // /status — Status do agente
    bot.command('status', async (ctx) => {
        const userId = ctx.from?.id;
        if (!userId || !(await guard.isAllowed(userId))) return;

        const provider = process.env.ACTIVE_PROVIDER || 'gemini';
        const maxIter = process.env.MAX_ITERATIONS || '5';
        const memWindow = process.env.MEMORY_WINDOW_SIZE || '20';

        await ctx.reply(
            `📊 *Status do LIA CLAW*\n\n` +
            `🟢 Status: *Online*\n` +
            `🧠 Provider: *${provider}*\n` +
            `🔁 Max iterações: *${maxIter}*\n` +
            `💾 Janela de memória: *${memWindow} msgs*\n` +
            `🗄️ Banco: *SQLite local*\n`,
            { parse_mode: 'Markdown' }
        );
    });

    // /ajuda — Lista de comandos
    bot.command('ajuda', async (ctx) => {
        const userId = ctx.from?.id;
        if (!userId || !(await guard.isAllowed(userId))) return;

        await ctx.reply(
            `📚 *Comandos do LIA CLAW*\n\n` +
            `/start — Boas-vindas\n` +
            `/reset — Limpa o histórico da conversa\n` +
            `/status — Status e configuração atual\n` +
            `/ajuda — Esta mensagem\n\n` +
            `*Ferramentas disponíveis:*\n` +
            `• 📁 Criar e ler arquivos locais\n` +
            `• 🌐 Busca na web (DuckDuckGo)\n` +
            `• 🕐 Data e hora atual\n\n` +
            `*Skills:* Carregadas automaticamente de \`.agents/skills/\``,
            { parse_mode: 'Markdown' }
        );
    });
}

// ============================================================
//  Tratamento de Sinais (Graceful Shutdown)
// ============================================================

async function shutdown() {
    console.log('\n[🛑 LIA CLAW] Encerrando graciosamente...');
    
    // Para todos os bots
    const stopPromises = Array.from(activeBots.values()).map(bot => bot.stop());
    await Promise.all(stopPromises);
    console.log('[🤖 Bots] Todos os bots parados.');

    DatabaseSingleton.close();
    process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

process.on('uncaughtException', (error) => {
    console.error('[❌ FATAL] Exceção não capturada:', error);
    DatabaseSingleton.close();
    process.exit(1);
});

// ============================================================
//  Execução
// ============================================================

main().catch((error) => {
    console.error('[❌ Main] Erro fatal na inicialização:', error);
    process.exit(1);
});
