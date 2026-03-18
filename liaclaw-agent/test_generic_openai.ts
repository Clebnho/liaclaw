import { ProviderFactory } from './src/providers/ProviderFactory';
import dotenv from 'dotenv';

dotenv.config();

async function testGenericOpenAI() {
    console.log(`\n--- Testando OPENAI Genérico (Base URL Custom) ---`);
    try {
        // Simulando um endpoint que não termina com a rota de chat
        const provider = ProviderFactory.getProvider('openai' as any, { 
            model: 'gpt-4o', 
            baseUrl: 'https://api.openai.com/v1',
            apiKey: process.env.OPENAI_API_KEY || 'dummy'
        });
        
        console.log(`✅ Provider instanciado com sucesso.`);
        // @ts-ignore
        console.log(`🔗 URL Resultante: ${provider.baseUrl}`);
        
    } catch (error: any) {
        console.error(`❌ Erro: ${error.message}`);
    }
}

testGenericOpenAI();
