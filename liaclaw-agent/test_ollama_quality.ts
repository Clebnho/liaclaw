import { ProviderFactory } from './src/providers/ProviderFactory';
import dotenv from 'dotenv';

dotenv.config();

async function testOllamaQuality() {
    console.log(`\n--- Testando QUALIDADE do Ollama (deepseek-r1:7b) ---`);
    try {
        const provider = ProviderFactory.getProvider('ollama', { model: 'deepseek-r1:7b' });
        const start = Date.now();
        const response = await provider.chat(
            [{ role: 'user', content: 'Crie um slogan de 3 palavras para uma agência de marketing focada em IA.' }],
            'Você é um especialista em marketing.'
        );
        const duration = (Date.now() - start) / 1000;
        console.log(`✅ Resultado: "${response.content.trim()}"`);
        console.log(`⏱️ Tempo: ${duration}s`);
    } catch (error: any) {
        console.error(`❌ Erro no Ollama: ${error.message}`);
    }
}

testOllamaQuality();
