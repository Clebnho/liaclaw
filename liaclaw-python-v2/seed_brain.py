import asyncio
import random
import sys
import os

# Adiciona o diretório atual ao path para encontrar o pacote 'app'
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.core.vector_store import vector_db

async def seed_brain():
    print("[🧠 Brain] Aquecendo o Cérebro Global com insights anonimizados...")
    
    insights = [
        "Campanhas de TikTok Ads para e-commerce de moda costumam performar melhor com vídeos de user-generated content (UGC).",
        "No nicho B2B, o LinkedIn Ads apresenta o menor custo por lead qualificado quando usado com formulários nativos da plataforma.",
        "Para lançamentos de infoprodutos, o tráfego pago no Instagram deve focar em stories nos primeiros 3 dias para máxima conversão.",
        "Empresas de SaaS em estágio inicial devem priorizar SEO programático para palavras-chave de 'melhores ferramentas alternativas' no Google.",
        "O ROI médio para campanhas de Google Search em serviços advocatícios gira em torno de 4x a 6x em cidades metropolitanas.",
        "Vídeos curtos (Reels/TikTok) com legendas dinâmicas aumentam o tempo de retenção médio em 40% em campanhas de topo de funil.",
        "O uso de IA para personalização de e-mail marketing resulta em um aumento de 25% na taxa de clique (CTR) comparado a fluxos estáticos."
    ]
    
    for content in insights:
        mock_embedding = [random.uniform(-1, 1) for _ in range(1536)]
        await vector_db.upsert(
            agency_id="GLOBAL_SEED",
            vector=mock_embedding,
            payload={
                "content": content,
                "intent": "MARKETING_STRATEGY",
                "type": "SEED_INSIGHT",
                "is_anonymous": True
            }
        )
    
    print("[✅ Brain] Aquecimento concluído. Cérebro Global operacional.")

if __name__ == "__main__":
    asyncio.run(seed_brain())
