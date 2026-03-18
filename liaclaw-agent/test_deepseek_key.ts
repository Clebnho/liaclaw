import axios from 'axios';
import dotenv from 'dotenv';
dotenv.config();

async function testDeepSeek() {
    console.log("--- Testando como chave DeepSeek ---");
    const apiKey = "sk_3DJPPrMvuVe0fqLnG6ngjiWqLcgjeDYD";
    try {
        const response = await axios.get(
            'https://api.deepseek.com/models',
            {
                headers: {
                    'Authorization': `Bearer ${apiKey}`
                },
                timeout: 30000
            }
        );
        console.log("✅ Sucesso (DeepSeek)!");
        console.log("Modelos encontrados:", response.data.data.slice(0, 3).map((m: any) => m.id));
    } catch (error: any) {
        console.error("❌ Erro DeepSeek:", error.response?.data?.error?.message || error.message);
    }
}

testDeepSeek();
