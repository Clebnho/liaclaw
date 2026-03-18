import { BaseTool } from './BaseTool';
import sharp from 'sharp';
import axios from 'axios';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';

export class ImageOverlayTool extends BaseTool {
    public readonly name = 'editar_imagem_texto';
    public readonly description = 'Adiciona texto ou marca d\'água em cima de uma imagem existente. Use para criar artes com frases, descontos ou logos.';
    
    public readonly parametersSchema = {
        imageUrl: { type: 'string', description: 'URL da imagem original (pode ser a URL do gerar_imagem).', required: true },
        text: { type: 'string', description: 'Texto que deseja escrever na imagem.', required: true },
        position: { type: 'string', description: 'Posição do texto (center, top, bottom, top-right). default: center', required: false },
        color: { type: 'string', description: 'Cor do texto (white, black, red). hex opcional.', required: false }
    };

    public async execute(args: { imageUrl: string, text: string, position?: string, color?: string }, _context?: any): Promise<{ output: string, error?: string }> {
        try {
            console.log(`[🎨 Creative] Editando imagem: ${args.imageUrl}`);
            
            // 1. Download da imagem original
            const response = await axios.get(args.imageUrl, { responseType: 'arraybuffer' });
            const inputBuffer = Buffer.from(response.data);

            const metadata = await sharp(inputBuffer).metadata();
            const width = metadata.width || 1024;
            const height = metadata.height || 1024;

            // 2. Criar o SVG do texto (mais flexível que canva no Sharp)
            const textColor = args.color || 'white';
            const fontSize = Math.floor(width / 15); // Dinâmico
            
            let topPosition = height / 2;
            if (args.position === 'top') topPosition = height * 0.1;
            if (args.position === 'bottom') topPosition = height * 0.8;
            if (args.position === 'top-right') topPosition = height * 0.1;

            const svgOverlay = `
                <svg width="${width}" height="${height}">
                    <style>
                        .title { fill: ${textColor}; font-size: ${fontSize}px; font-weight: bold; font-family: 'Arial', sans-serif; filter: drop-shadow(2px 2px 2px black); }
                    </style>
                    <text x="50%" y="${topPosition}" text-anchor="middle" class="title">${args.text.toUpperCase()}</text>
                </svg>`;

            const svgBuffer = Buffer.from(svgOverlay);

            // 3. Mesclar (Composition)
            const outputBuffer = await sharp(inputBuffer)
                .composite([{ input: svgBuffer, top: 0, left: 0 }])
                .toFormat('jpg', { quality: 85 })
                .toBuffer();

            // 4. Salvar localmente e gerar URL temporária (via servidor ou local storage)
            // No modo Antigravity, salvamos na pasta data/media
            const fileName = `edit_${uuidv4()}.jpg`;
            const mediaDir = path.join(process.cwd(), 'data', 'media');
            if (!fs.existsSync(mediaDir)) fs.mkdirSync(mediaDir, { recursive: true });
            
            const filePath = path.join(mediaDir, fileName);
            fs.writeFileSync(filePath, outputBuffer);

            // Em produção SaaS, aqui você faria upload para S3/Supabase.
            // Para local bot, retornamos o path ou simulamos URL.
            // O AgentController saberá lidar se retornar a URL do arquivo local se configurado.
            
            return {
                output: `✅ Texto adicionado com sucesso!\nArte final disponível localmente: data/media/${fileName}\n(Em produção SaaS, a imagem seria enviada para o Storage da Agência).`
            };

        } catch (error: any) {
            console.error(`[🎨 Creative Error]:`, error.message);
            return { output: '', error: `Erro na edição de imagem: ${error.message}` };
        }
    }
}
