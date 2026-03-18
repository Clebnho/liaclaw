// ============================================================
//  LIA CLAW — TelegramOutputHandler (Strategy Pattern)
//  src/handlers/TelegramOutputHandler.ts
// ============================================================

import { Context, InputFile } from 'grammy';
import fs from 'fs';
import path from 'path';

const MAX_TEXT_LENGTH = 4096; // Limite do Telegram
const SLEEP_MS = 500; // Delay entre chunks (evita rate limit 429)

/**
 * Estratégias de envio disponíveis.
 */
enum OutputStrategy {
    TEXT = 'text',
    CHUNKS = 'chunks',
    FILE = 'file',
    MEDIA = 'media',
}

/**
 * Handler de saída do Telegram.
 * Implementa o padrão Strategy para decidir como enviar a resposta.
 */
export class TelegramOutputHandler {
    /**
     * Envia uma resposta ao usuário via Telegram.
     * Decide automaticamente a estratégia baseada no tamanho do conteúdo.
     */
    public static async send(ctx: Context, content: string): Promise<void> {
        const strategy = TelegramOutputHandler.selectStrategy(content);

        switch (strategy) {
            case OutputStrategy.TEXT:
                await TelegramOutputHandler.sendText(ctx, content);
                break;
            case OutputStrategy.CHUNKS:
                await TelegramOutputHandler.sendChunks(ctx, content);
                break;
            case OutputStrategy.FILE:
                await TelegramOutputHandler.sendAsFile(ctx, content);
                break;
            case OutputStrategy.MEDIA:
                await TelegramOutputHandler.sendMedia(ctx, content);
                break;
        }
    }


    /**
     * Sinaliza ao usuário que o bot está "digitando" (Chat Action).
     */
    public static async sendTyping(ctx: Context): Promise<void> {
        try {
            await ctx.replyWithChatAction('typing');
        } catch {
            // Ignora falhas no chat action (não crítico)
        }
    }

    /**
     * Seleciona a estratégia de envio baseada no tamanho do conteúdo.
     */
    private static selectStrategy(content: string): OutputStrategy {
        if (TelegramOutputHandler.containsMediaUrl(content)) {
            return OutputStrategy.MEDIA;
        }
        if (content.length <= MAX_TEXT_LENGTH) {
            return OutputStrategy.TEXT;
        }
        if (content.length <= MAX_TEXT_LENGTH * 3) {
            return OutputStrategy.CHUNKS;
        }
        return OutputStrategy.FILE;
    }


    /**
     * Envia como texto Markdown simples.
     */
    private static async sendText(ctx: Context, content: string): Promise<void> {
        await ctx.reply(content, { parse_mode: 'Markdown' }).catch(async () => {
            // Fallback sem Markdown se houver erro de parse
            await ctx.reply(content);
        });
    }

    /**
     * Divide e envia em múltiplos chunks com delay entre eles.
     */
    private static async sendChunks(ctx: Context, content: string): Promise<void> {
        const chunks: string[] = [];
        let remaining = content;

        while (remaining.length > 0) {
            // Tenta quebrar em limite natural (parágrafo/linha)
            let cutAt = MAX_TEXT_LENGTH;
            if (remaining.length > MAX_TEXT_LENGTH) {
                const lastBreak = remaining.lastIndexOf('\n', MAX_TEXT_LENGTH);
                if (lastBreak > MAX_TEXT_LENGTH * 0.7) {
                    cutAt = lastBreak;
                }
            }

            chunks.push(remaining.substring(0, Math.min(cutAt, remaining.length)));
            remaining = remaining.substring(Math.min(cutAt, remaining.length));
        }

        for (let i = 0; i < chunks.length; i++) {
            await ctx.reply(chunks[i], { parse_mode: 'Markdown' }).catch(async () => {
                await ctx.reply(chunks[i]);
            });

            // Rate limiting: aguarda entre chunks
            if (i < chunks.length - 1) {
                await new Promise((resolve) => setTimeout(resolve, SLEEP_MS));
            }
        }
    }

    /**
     * Envia como arquivo .md para respostas muito longas.
     */
    private static async sendAsFile(ctx: Context, content: string): Promise<void> {
        const tmpPath = path.resolve('./tmp', `liaclaw_response_${Date.now()}.md`);

        try {
            // Garante que o diretório tmp existe
            const tmpDir = path.dirname(tmpPath);
            if (!fs.existsSync(tmpDir)) {
                fs.mkdirSync(tmpDir, { recursive: true });
            }

            fs.writeFileSync(tmpPath, content, 'utf-8');

            await ctx.replyWithDocument(new InputFile(tmpPath), {
                caption: '📄 Resposta completa do LIA CLAW (arquivo Markdown)',
            });
        } finally {
            // Limpa o arquivo temporário após envio
            if (fs.existsSync(tmpPath)) {
                fs.unlinkSync(tmpPath);
            }
        }
    }

    /**
     * Detecta se o conteúdo contém URLs de imagem ou vídeo conhecidas (Fal.ai, Cloudinary, etc).
     */
    private static containsMediaUrl(content: string): boolean {
        const mediaRegex = /https?:\/\/[^\s]+?\.(jpg|jpeg|png|gif|webp|mp4|mov|webm)/i;
        const falMediaRegex = /https?:\/\/v[0-9]+\.fal\.media\/[^\s]+/i;
        const pollinationRegex = /https?:\/\/image\.pollinations\.ai\/[^\s]+/i;
        return mediaRegex.test(content) || falMediaRegex.test(content) || pollinationRegex.test(content);
    }

    /**
     * Extrai URLs e envia como mídia real no Telegram.
     */
    private static async sendMedia(ctx: Context, content: string): Promise<void> {
        const urlRegex = /(https?:\/\/[^\s]+)/g;
        const urls = content.match(urlRegex) || [];
        
        // Envia o texto primeiro (sem as URLs se quiser limpar, ou completo)
        await TelegramOutputHandler.sendText(ctx, content);

        for (const url of urls) {
            try {
                if (url.includes('.mp4') || url.includes('.mov') || url.includes('.webm') || url.includes('animatediff')) {
                    await ctx.replyWithVideo(new InputFile({ url }), {
                        caption: '🎬 Vídeo Gerado pelo LIA CLAW'
                    });
                } else if (url.includes('.jpg') || url.includes('.jpeg') || url.includes('.png') || url.includes('.webp') || url.includes('fal.media') || url.includes('pollinations.ai')) {
                    await ctx.replyWithPhoto(new InputFile({ url }), {
                        caption: '🎨 Imagem Gerada pelo LIA CLAW'
                    });
                }
            } catch (err: any) {
                console.error(`[🚨 Media Error] Falha ao enviar ${url}:`, err.message);
            }
        }
    }

    /**
     * Envia uma mensagem de erro formatada.
     */
    public static async sendError(ctx: Context, errorMessage: string): Promise<void> {

        await ctx.reply(`⚠️ *Erro:* ${errorMessage}`, { parse_mode: 'Markdown' }).catch(
            async () => ctx.reply(`⚠️ Erro: ${errorMessage}`)
        );
    }
}
