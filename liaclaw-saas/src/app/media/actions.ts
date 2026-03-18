'use server'

import axios from 'axios';
import { requirePermission } from '@/lib/auth-utils';
import { prisma } from '@/lib/prisma';

const FAL_KEY = process.env.FAL_KEY;

export async function generateImage(prompt: string, provider: 'fal' | 'pollinations' = 'fal') {
    await requirePermission('canViewAgents'); // Permissão básica para usar a ferramenta

    if (provider === 'pollinations') {
        // Pollinations é simples, retorna a URL diretamente
        return { 
            url: `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=1024&height=1024&nologo=true`,
            provider: 'pollinations'
        };
    }

    if (!FAL_KEY || FAL_KEY.includes('b5e6')) { // Verificação simples se a chave foi setada
        // Use the hardcoded key if env is not updated yet in the runtime
        const key = FAL_KEY || "b5e667d2-a21c-4cfa-9ce8-99362dbcdb52:684ae7af6b19cb1e8a6804f8da75c519";
        
        try {
            const response = await axios.post(
                'https://fal.run/fal-ai/flux/schnell',
                {
                    prompt,
                    image_size: 'square_hd',
                    num_inference_steps: 4,
                    enable_safety_checker: true
                },
                {
                    headers: {
                        'Authorization': `Key ${key}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            return { 
                url: response.data.images[0].url,
                provider: 'fal'
            };
        } catch (error: any) {
            console.error('Erro Fal.ai Image:', error.response?.data || error.message);
            throw new Error('Falha ao gerar imagem.');
        }
    }
    
    throw new Error('API Key do Fal.ai não configurada.');
}

export async function generateVideo(prompt: string) {
    await requirePermission('canViewAgents');

    const key = FAL_KEY || "b5e667d2-a21c-4cfa-9ce8-99362dbcdb52:684ae7af6b19cb1e8a6804f8da75c519";

    try {
        const response = await axios.post(
            'https://fal.run/fal-ai/fast-animatediff',
            {
                prompt,
                num_frames: 16,
                fps: 8,
            },
            {
                headers: {
                    'Authorization': `Key ${key}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        return { 
            url: response.data.video.url,
            provider: 'fal'
        };
    } catch (error: any) {
        console.error('Erro Fal.ai Video:', error.response?.data || error.message);
        throw new Error('Falha ao gerar vídeo.');
    }
}
