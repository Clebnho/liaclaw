import axios from 'axios';
import dotenv from 'dotenv';
dotenv.config();

async function testFalImage() {
    console.log("--- Testando Fal.ai Image (Flux) ---");
    const apiKey = "b5e667d2-a21c-4cfa-9ce8-99362dbcdb52:684ae7af6b19cb1e8a6804f8da75c519";
    try {
        const response = await axios.post(
            'https://fal.run/fal-ai/flux/schnell',
            {
                prompt: 'A futuristic tech office, 8k, cinematic lighting',
                image_size: 'landscape_4_3',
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
        console.log("✅ Sucesso Fal.ai!");
        console.log("URL da Imagem:", response.data.images[0].url);
    } catch (error: any) {
        console.error("❌ Erro Fal.ai:", error.response?.data || error.message);
    }
}

testFalImage();
