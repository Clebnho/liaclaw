import { ProviderFactory } from './src/providers/ProviderFactory';
import dotenv from 'dotenv';
import path from 'path';

// Carrega env do diretório do agente
dotenv.config();

async function testProvider(name: string, model?: string) {
    console.log(`\n--- Testando Provider: ${name.toUpperCase()} (${model || 'padrão'}) ---`);
    try {
        const provider = ProviderFactory.getProvider(name as any, { model });
        const start = Date.now();
        const response = await provider.chat(
            [{ role: 'user', content: 'Responda com apenas uma palavra: funcionando?' }],
            'Você é um assistente de teste.'
        );
        const duration = (Date.now() - start) / 1000;
        console.log(`✅ Sucesso!`);
        console.log(`Resposta: "${response.content.trim()}"`);
        console.log(`Tempo: ${duration}s`);
    } catch (error: any) {
        console.error(`❌ Falha: ${error.message}`);
    }
}

async function runTests() {
    // 1. Testar Ollama Local (DeepSeek-R1)
    await testProvider('ollama', 'deepseek-r1:7b');

    // 2. Testar Claude (Anthropic) - Pode falhar se a key for inválida
    await testProvider('claude');
}

runTests();
