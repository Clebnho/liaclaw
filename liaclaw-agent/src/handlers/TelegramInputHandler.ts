// ============================================================
//  LIA CLAW — TelegramInputHandler
//  src/handlers/TelegramInputHandler.ts
// ============================================================

import { Bot, Context } from 'grammy';
import axios from 'axios';
import { ProviderFactory } from '../providers/ProviderFactory';
import dotenv from 'dotenv';

dotenv.config();

import { prisma } from '../lib/prisma';

/**
 * Whitelist de IDs de usuários autorizados.
 * Valida o acesso dinamicamente via Banco de Dados (PostgreSQL).
 */
export class WhitelistGuard {
    /**
     * Valida se um usuário está na whitelist de um canal específico.
     * @param userId ID do usuário no Telegram/WhatsApp
     * @param channelId ID do canal no banco de dados
     */
    public async isAllowed(userId: number, channelId?: string): Promise<boolean> {
        // IDs globais do .env continuam funcionando como "Master Bypass"
        const globalRaw = process.env.TELEGRAM_ALLOWED_USER_IDS || '';
        const globalIds = globalRaw.split(',').map(id => id.trim());
        
        if (globalIds.includes(userId.toString())) return true;

        if (!channelId) return false;

        // Verifica no banco de dados se o usuário está na whitelist do canal
        const channel = await prisma.channel.findUnique({
            where: { id: channelId },
            select: { whitelist: true }
        });

        if (!channel) return false;

        return channel.whitelist.includes(userId.toString());
    }
}

/**
 * Configura o handler de input do Telegram.
 * Valida whitelist e repassa para o AgentController.
 */
export function setupInputHandler(
    bot: Bot,
    guard: WhitelistGuard,
    onMessage: (userId: string, text: string, ctx: Context) => Promise<void>,
    channelId?: string
): void {
    // Handler para mensagens de texto
    bot.on('message:text', async (ctx) => {
        const userId = ctx.from?.id;
        const username = ctx.from?.username || ctx.from?.first_name || 'Desconhecido';

        if (!userId) {
            console.warn('[📥 Input] Mensagem sem userId — ignorada.');
            return;
        }

        // RF-02: Valida whitelist ANTES de qualquer processamento
        const allowed = await guard.isAllowed(userId, channelId);
        if (!allowed) {
            console.warn(`[🛡️  Guard] Acesso negado para userId: ${userId} (@${username}) em canal ${channelId || 'Master'}`);
            return;
        }

        const text = ctx.message.text.trim();
        if (!text) return;

        console.log(`[📥 Input] Mensagem de ${userId} (@${username}): "${text.substring(0, 80)}"`);

        await onMessage(userId.toString(), text, ctx);
    });

    // Handler para documentos (PDFs) — futuro
    bot.on('message:document', async (ctx) => {
        const userId = ctx.from?.id;
        if (!userId || !(await guard.isAllowed(userId, channelId))) return;

        ctx.reply('📄 Suporte a documentos em breve! Por enquanto, envie texto.');
    });

    // Handler para áudios — AGORA COM SUPORTE REAL!
    bot.on('message:voice', async (ctx) => {
        const userId = ctx.from?.id;
        const username = ctx.from?.username || ctx.from?.first_name || 'Desconhecido';
        if (!userId || !(await guard.isAllowed(userId, channelId))) return;

        try {
            console.log(`[🎙️  Voice] Baixando áudio de ${userId} (@${username})...`);
            
            // 1. Obtém informações do arquivo no Telegram
            const voice = ctx.message.voice;
            const file = await ctx.getFile();
            const filePath = file.file_path;
            const fileUrl = `https://api.telegram.org/file/bot${bot.token}/${filePath}`;

            // 2. Baixa o arquivo para um Buffer
            const response = await axios.get(fileUrl, { responseType: 'arraybuffer' });
            const buffer = Buffer.from(response.data);

            // 3. Obtém o provider ativo e transcreve
            const provider = ProviderFactory.getActiveProvider();
            if (!provider.transcribe) {
                await ctx.reply('🎙️ Desculpe, o motor de áudio não está disponível para este provedor.');
                return;
            }

            console.log(`[🎙️  Voice] Transcrevendo áudio via ${provider.name}...`);
            const transcribedText = await provider.transcribe(buffer, 'voice.ogg');

            if (!transcribedText || transcribedText.trim().length === 0) {
                await ctx.reply('🎙️ Não consegui entender o que você disse. Pode repetir?');
                return;
            }

            console.log(`[🎙️  Voice] Transcrição concluída: "${transcribedText.substring(0, 50)}..."`);

            // 4. Processa o texto transcrito
            await onMessage(userId.toString(), transcribedText, ctx);

        } catch (error: any) {
            console.error('[❌ Voice Error]:', error.message);
            await ctx.reply('🎙️ Ocorreu um erro ao processar seu áudio. Tente novamente em instantes.');
        }
    });
}
