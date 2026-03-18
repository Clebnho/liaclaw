import { BaseTool } from './BaseTool';
import axios from 'axios';


export class ImageGeneratorTool extends BaseTool {
    public readonly name = 'gerar_imagem';
    public readonly description = 'Gera uma imagem de alta qualidade baseada em uma descrição (prompt). Use para posts, artes e anúncios.';
    public readonly parametersSchema = {
        description: { type: 'string', description: 'Descrição detalhada da imagem a ser gerada.', required: true },
        size: { type: 'string', description: 'Tamanho da imagem (ex: 1024x1024). Opcional.', required: false }
    };

    public async execute(args: { description: string, size?: string }, _context?: any): Promise<{ output: string, error?: string }> {
        console.log(`[🎨 Creative] Gerando imagem real via Fal.ai: ${args.description}`);
        
        const apiKey = process.env.FAL_KEY;
        if (!apiKey) {
            return { output: '', error: 'API Key do Fal.ai não configurada no servidor do agente.' };
        }

        try {
            const response = await axios.post(
                'https://fal.run/fal-ai/flux/schnell',
                {
                    prompt: args.description,
                    image_size: args.size || 'square_hd',
                    num_inference_steps: 4,
                    enable_safety_checker: true
                },
                {
                    headers: {
                        'Authorization': `Key ${apiKey}`,
                        'Content-Type': 'application/json'
                    },
                    timeout: 60000
                }
            );

            const imageUrl = response.data.images[0].url;
            return {
                output: `✅ Imagem gerada com sucesso!\nURL: ${imageUrl}\nVocê pode visualizar ou baixar a imagem através deste link.`
            };
        } catch (error: any) {
            console.error(`[🎨 Creative Error]:`, error.response?.data || error.message);
            
            // Fallback para Pollinations se Fal.ai falhar
            console.log(`[🎨 Creative] Falha no Fal.ai. Tentando Pollinations como fallback...`);
            try {
                const pollinationsUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(args.description)}?width=1024&height=1024&nologo=true`;
                return {
                    output: `✅ Imagem gerada via Pollinations (Fallback):\nURL: ${pollinationsUrl}`
                };
            } catch (pollError) {
                return { output: '', error: `Falha na geração de imagem (todas as fontes esgotadas).` };
            }
        }
    }

}
