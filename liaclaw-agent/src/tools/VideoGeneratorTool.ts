import { BaseTool } from './BaseTool';
import axios from 'axios';

export class VideoGeneratorTool extends BaseTool {
    public readonly name = 'gerar_video';
    public readonly description = 'Gera um vídeo curto (animação) de alta qualidade baseado em uma descrição. Ideal para anúncios dinâmicos e posts.';
    public readonly parametersSchema = {
        description: { type: 'string', description: 'Descrição detalhada do vídeo/animação a ser gerado.', required: true }
    };

    public async execute(args: { description: string }, _context?: any): Promise<{ output: string, error?: string }> {
        console.log(`[🎬 Video] Gerando vídeo real via Fal.ai: ${args.description}`);
        
        const apiKey = process.env.FAL_KEY;
        if (!apiKey) {
            return { output: '', error: 'API Key do Fal.ai não configurada no servidor do agente.' };
        }

        try {
            const response = await axios.post(
                'https://fal.run/fal-ai/fast-animatediff',
                {
                    prompt: args.description,
                    num_frames: 16,
                    fps: 8,
                },
                {
                    headers: {
                        'Authorization': `Key ${apiKey}`,
                        'Content-Type': 'application/json'
                    },
                    timeout: 120000 // Vídeos demoram mais
                }
            );

            const videoUrl = response.data.video.url;
            return {
                output: `✅ Vídeo gerado com sucesso!\nURL: ${videoUrl}\nO vídeo está processado e pronto para visualização.`
            };
        } catch (error: any) {
            console.error(`[🎬 Video Error]:`, error.response?.data || error.message);
            return { output: '', error: `Falha na geração de vídeo: ${error.message}` };
        }
    }
}
