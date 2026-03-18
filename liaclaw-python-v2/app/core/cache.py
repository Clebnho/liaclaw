import os
import json
import hashlib
from typing import Optional

class CacheLayer:
    """
    Camada de Cache Híbrida (LRS - Local Response Storage)
    Implementa um cache in-memory simples para ambientes sem Redis ativo,
    garantindo economia de tokens e velocidade.
    """
    def __init__(self):
        self._memory_cache = {}
        self.ttl = 3600  # 1 hora por padrão

    def _generate_key(self, agency_id: str, content: str) -> str:
        # Chave isolada por agência + hash do conteúdo
        content_hash = hashlib.md5(content.strip().lower().encode()).hexdigest()
        return f"cache:{agency_id}:{content_hash}"

    async def get(self, agency_id: str, content: str) -> Optional[str]:
        try:
            key = self._generate_key(agency_id, content)
            # Tenta buscar do cache in-memory
            cached = self._memory_cache.get(key)
            if cached:
                print(f"[⚡ Cache] Hit para agência {agency_id}")
                return cached
            return None
        except Exception as e:
            print(f"[⚠️ Cache] Erro ao ler: {e}")
            return None

    async def set(self, agency_id: str, content: str, response: str):
        try:
            key = self._generate_key(agency_id, content)
            self._memory_cache[key] = response
            # Limita tamanho do cache em memória para 1000 itens
            if len(self._memory_cache) > 1000:
                self._memory_cache.pop(next(iter(self._memory_cache)))
        except Exception as e:
            print(f"[⚠️ Cache] Erro ao salvar: {e}")

cache = CacheLayer()
