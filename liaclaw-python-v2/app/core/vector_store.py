from qdrant_client import QdrantClient
from qdrant_client.http import models
import os

class VectorStore:
    def __init__(self):
        # Fallback Híbrido: Se não houver servidor Qdrant, usa armazenamento local em disco
        url = os.getenv("QDRANT_URL", "http://localhost:6333")
        api_key = os.getenv("QDRANT_API_KEY")
        
        try:
            # Tenta conectar ao servidor remoto
            self.client = QdrantClient(url=url, api_key=api_key, timeout=2)
            self.client.get_collections()
            print("[✅ Qdrant] Conectado ao servidor remoto.")
        except Exception:
            # Fallback para armazenamento Local (Persistente em pasta local)
            local_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../data/qdrant_db")
            if not os.path.exists(local_path):
                os.makedirs(local_path, exist_ok=True)
            
            try:
                self.client = QdrantClient(path=local_path)
                print(f"[ℹ️ Qdrant] Usando Armazenamento Local Persistente em {local_path}")
            except RuntimeError as e:
                if "already accessed by another instance" in str(e):
                    print("[⚠️ Qdrant] Pasta bloqueada por outro processo. Usando Volatile In-Memory para esta instância.")
                    self.client = QdrantClient(location=":memory:")
                else:
                    raise e
        
        # Garante que a coleção existe
        self._init_collection()

    def _init_collection(self):
        try:
            collections = self.client.get_collections().collections
            exists = any(c.name == "marketing_knowledge" for c in collections)
            if not exists:
                self.client.create_collection(
                    collection_name="marketing_knowledge",
                    vectors_config=models.VectorParams(size=1536, distance=models.Distance.COSINE),
                )
                print("[🧠 Qdrant] Coleção 'marketing_knowledge' criada.")
        except Exception as e:
            print(f"[❌ Qdrant Init] {e}")

    async def search(self, agency_id: str, query_vector: list, limit: int = 5):
        try:
            return self.client.search(
                collection_name="marketing_knowledge",
                query_vector=query_vector,
                query_filter=models.Filter(
                    must=[
                        models.FieldCondition(key="agency_id", match=models.MatchValue(value=agency_id))
                    ]
                ),
                limit=limit
            )
        except Exception as e:
            print(f"[❌ Qdrant Search] {e}")
            return []

    async def search_global(self, exclude_agency_id: str, query_vector: list, limit: int = 3):
        try:
            return self.client.search(
                collection_name="marketing_knowledge",
                query_vector=query_vector,
                query_filter=models.Filter(
                    must_not=[
                        models.FieldCondition(key="agency_id", match=models.MatchValue(value=exclude_agency_id))
                    ]
                ),
                limit=limit
            )
        except Exception as e:
            print(f"[❌ Qdrant Global] {e}")
            return []

    async def upsert(self, agency_id: str, vector: list, payload: dict):
        import uuid
        try:
            self.client.upsert(
                collection_name="marketing_knowledge",
                points=[
                    models.PointStruct(
                        id=str(uuid.uuid4()),
                        vector=vector,
                        payload={**payload, "agency_id": agency_id}
                    )
                ]
            )
            print(f"[✅ Qdrant] Novo conhecimento salvo para agência {agency_id}")
        except Exception as e:
            print(f"[❌ Qdrant Upsert] {e}")

# Singleton
vector_db = VectorStore()
