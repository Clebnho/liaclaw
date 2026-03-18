import httpx
import os
from typing import List, Dict

class MarketingIntelligenceTool:
    """
    Ferramenta de elite para monitoramento de concorrentes e tendências.
    Utiliza scraping avançado e análise de anúncios (Simulado).
    """
    def __init__(self):
        self.api_key = os.getenv("SERPER_API_KEY", "")

    async def analyze_competitor(self, competitor_url: str) -> Dict:
        print(f"[🔍 Intelligence] Analisando concorrente via Google Search: {competitor_url}")
        
        if not self.api_key:
            # Fallback mock se sem chave
            return {
                "ads_active": ["Simulado: 12 anúncios detectados"],
                "top_keywords": ["marketing", "seo", "branding"],
                "strategy_detected": "Foco em conversão direta."
            }

        async with httpx.AsyncClient() as client:
            try:
                # Busca por anúncios e menções do concorrente
                response = await client.post(
                    "https://google.serper.dev/search",
                    headers={"X-API-KEY": self.api_key, "Content-Type": "application/json"},
                    json={"q": f"site:{competitor_url} ads", "num": 10},
                    timeout=10.0
                )
                data = response.json()
                
                # Extrações reais (Simplificado para o orquestrador)
                organic = data.get("organic", [])
                results = [res.get("snippet", "") for res in organic[:5]]
                
                return {
                    "source": "Google Live Data",
                    "mentions": results,
                    "competitor": competitor_url,
                    "detected_keywords": [res.get("title", "").split()[0] for res in organic[:3]]
                }
            except Exception as e:
                print(f"[❌ Intelligence Error] {e}")
                return {"error": "Falha na busca real."}

    async def get_market_trends(self, niche: str) -> List[str]:
        print(f"[📈 Trends] Buscando tendências reais via Serper para: {niche}")
        
        if not self.api_key:
            return [f"Tendência simulada: Crescimento orgânico em {niche}"]

        async with httpx.AsyncClient() as client:
            try:
                response = await client.post(
                    "https://google.serper.dev/search",
                    headers={"X-API-KEY": self.api_key, "Content-Type": "application/json"},
                    json={"q": f"latest marketing trends for {niche} 2026", "num": 5},
                    timeout=10.0
                )
                data = response.json()
                return [res.get("snippet", "Sem detalhes.") for res in data.get("organic", [])]
            except Exception as e:
                print(f"[❌ Trends Error] {e}")
                return [f"Erro ao buscar tendências para {niche}"]

intelligence_tool = MarketingIntelligenceTool()
