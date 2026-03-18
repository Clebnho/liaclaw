import { AgentController } from './src/core/AgentController';
import dotenv from 'dotenv';
dotenv.config();

async function runTest() {
    const controller = new AgentController();
    console.log('--- Iniciando Teste de Consumo SaaS ---');
    
    const response = await controller.processMessage(
        'test-user-simulated', 
        'Olá, você está funcionando?', 
        'agent-mkt-master'
    );
    
    console.log('Resposta do Agente:', response);
    console.log('--- Teste Concluído ---');
    process.exit(0);
}

runTest().catch(console.error);
