import { BaseTool } from './BaseTool';
import axios from 'axios';
import { prisma } from '../lib/prisma';

export class ApifyTool extends BaseTool {
    public readonly name = 'apify_scraper';
    public readonly description = 'Executa extração de dados avançada do Instagram, TikTok ou portais de notícias usando Apify. Use para relatórios reais e monitoramento de concorrência.';
    
    public readonly parametersSchema = {
        actorId: { 
            type: 'string', 
            description: 'ID do Ator Apify (ex: apify/instagram-scraper-lite para perfis, apify/google-search-scraper para notícias).', 
            required: true 
        },
        input: { 
            type: 'object', 
            description: 'Input JSON para o ator (ex: { "search": "trend marketing" } ou { "directUrls": ["..."] }).', 
            required: true 
        }
    };

    public async execute(args: { actorId: string, input: any }, _context?: any): Promise<{ output: string, error?: string }> {
        const agencyId = _context?.agencyId;
        
        if (!agencyId) {
            return { output: '', error: 'ID da agência não fornecido no contexto.' };
        }

        // Busca chaves individuais da agência
        const agency = await (prisma as any).agency.findUnique({
            where: { id: agencyId },
            select: { apifyKey: true, apifyUserId: true }
        });

        const token = agency?.apifyKey || process.env.APIFY_TOKEN;
        
        if (!token) {
            return { output: '', error: 'Token do Apify não configurado para esta agência.' };
        }

        try {
            console.log(`[🕷️ Apify] Rodando ator: ${args.actorId}`);
            
            // 1. Inicia o ator
            const runRes = await axios.post(
                `https://api.apify.com/v2/acts/${args.actorId}/runs?token=${token}`,
                args.input,
                { headers: { 'Content-Type': 'application/json' } }
            );

            const runId = runRes.data.data.id;
            const datasetId = runRes.data.data.defaultDatasetId;

            console.log(`[🕷️ Apify] Run ID: ${runId}. Aguardando conclusão...`);

            // 2. Aguarda conclusão (Polling simples para MVP, em prod usar Webhooks)
            // Para UX de chat, esperaremos até 60s
            let status = 'RUNNING';
            let attempts = 0;
            while (status !== 'SUCCEEDED' && attempts < 12) {
                await new Promise(r => setTimeout(r, 5000));
                const checkRes = await axios.get(`https://api.apify.com/v2/actor-runs/${runId}?token=${token}`);
                status = checkRes.data.data.status;
                attempts++;
                if (status === 'FAILED' || status === 'ABORTED') break;
            }

            if (status !== 'SUCCEEDED') {
                return { output: `A extração demorou demais ou falhou (Status: ${status}). Run ID: ${runId}` };
            }

            // 3. Pega os resultados
            const dataRes = await axios.get(`https://api.apify.com/v2/datasets/${datasetId}/items?token=${token}`);
            const items = dataRes.data;

            return {
                output: `✅ Extração concluída com sucesso (${items.length} itens encontrados).\n\nResultados encontrados:\n${JSON.stringify(items.slice(0, 10), null, 2)}`
            };

        } catch (error: any) {
            console.error(`[🕷️ Apify Error]:`, error.response?.data || error.message);
            return { output: '', error: `Erro na execução do Apify: ${error.message}` };
        }
    }
}
