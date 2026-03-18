import axios from 'axios';
import dotenv from 'dotenv';
dotenv.config();

async function testTogetherImage() {
    console.log("--- Testando Together AI Image Generation ---");
    const apiKey = "sk_3DJPPrMvuVe0fqLnG6ngjiWqLcgjeDYD";
    try {
        const response = await axios.post(
            'https://api.together.xyz/v1/images/generations',
            {
                model: 'black-forest-labs/FLUX.1-schnell',
                prompt: 'A futuristic marketing agency office with AI holograms, cinematic lighting, 8k',
                width: 1024,
                height: 768,
                steps: 4,
                n: 1,
                response_format: 'url'
            },
            {
                headers: {
                    'Authorization': `Bearer ${apiKey}`,
                    'Content-Type': 'application/json'
                },
                timeout: 60000
            }
        );
        console.log("✅ Sucesso!");
        console.log("URL da Imagem:", response.data.data[0].url);
    } catch (error: any) {
        console.error("❌ Erro:", error.response?.data || error.message);
    }
}

testTogetherImage();
