
import cron from 'node-cron';
import { Bot } from 'grammy';
import { ManusAiTool } from '../tools/ManusAiTool';
import { prisma } from '../lib/prisma';

export class DailyScheduler {
    private bot: Bot;
    private manusTool: ManusAiTool;

    constructor(bot: Bot) {
        this.bot = bot;
        this.manusTool = new ManusAiTool();
    }

    public start() {
        console.log('[📅 Scheduler] Iniciando agendador diário (8:00 AM)...');
        
        // Agenda para as 08:00 todos os dias
        cron.schedule('0 8 * * *', async () => {
            console.log('[📅 Scheduler] Executando rotina matinal do Manus AI...');
            await this.sendManusSummary();
        }, {
            timezone: "America/Sao_Paulo"
        });

        // Para teste imediato (opcional, comentar em prod)
        // setTimeout(() => this.sendManusSummary(), 5000);
    }

    private async sendManusSummary() {
        try {
            const allowedIds = process.env.TELEGRAM_ALLOWED_USER_IDS?.split(',') || [];
            if (allowedIds.length === 0) return;

            // Busca tarefas do Manus AI
            const result = await this.manusTool.execute({ acao: 'listar' });
            
            const message = `☀️ *Bom dia! Aqui estão suas tarefas do Manus AI para hoje:*\n\n${result.output}\n\n💡 *Responda "OK [ID]" para autorizar a execução de alguma tarefa.*`;

            for (const id of allowedIds) {
                try {
                    await this.bot.api.sendMessage(id, message, { parse_mode: 'Markdown' });
                } catch (err) {
                    console.error(`[📅 Scheduler] Erro ao enviar para ${id}:`, (err as Error).message);
                }
            }
        } catch (error) {
            console.error('[📅 Scheduler] Erro crítico na rotina:', error);
        }
    }
}
