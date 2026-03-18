import axios from 'axios';
import dotenv from 'dotenv';
dotenv.config();

async function testOpenAI() {
    console.log("--- Testando como chave OpenAI ---");
    const apiKey = "sk_3DJPPrMvuVe0fqLnG6ngjiWqLcgjeDYD";
    try {
        const response = await axios.get(
            'https://api.openai.com/v1/models',
            {
                headers: {
                    'Authorization': `Bearer ${apiKey}`
                },
                timeout: 30000
            }
        );
        console.log("✅ Sucesso (OpenAI)!");
        console.log("Modelos encontrados:", response.data.data.slice(0, 3).map((m: any) => m.id));
    } catch (error: any) {
        console.error("❌ Erro OpenAI:", error.response?.data?.error?.message || error.message);
    }
}

testOpenAI();
