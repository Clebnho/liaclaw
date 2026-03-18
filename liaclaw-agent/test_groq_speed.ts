import { ProviderFactory } from './src/providers/ProviderFactory';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

async function testGroqSpeed() {
    console.log(`\n--- Testando VELOCIDADE do Groq ---`);
    try {
        const provider = ProviderFactory.getProvider('groq', { model: 'llama-3.3-70b-versatile' });
        const start = Date.now();
        const response = await provider.chat(
            [{ role: 'user', content: 'Responda com apenas "OK" se receber este sinal.' }],
            'Você é um assistente de teste de latência.'
        );
        const duration = (Date.now() - start) / 1000;
        console.log(`✅ Resultado: "${response.content.trim()}"`);
        console.log(`🚀 Tempo de latência: ${duration}s`);
    } catch (error: any) {
        console.error(`❌ Erro no Groq: ${error.message}`);
    }
}

testGroqSpeed();
