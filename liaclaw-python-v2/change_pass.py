import os
from supabase import create_client, Client
from dotenv import load_dotenv

# Carrega variáveis do arquivo .env do SaaS
env_path = "/home/guest/Área de trabalho/liaclaw/liaclaw-saas/.env"
load_dotenv(env_path)

url = os.getenv("NEXT_PUBLIC_SUPABASE_URL")
key = os.getenv("SUPABASE_SERVICE_ROLE_KEY")

if not url or not key:
    print("❌ Erro: SUPABASE_URL ou SERVICE_ROLE_KEY não encontrados.")
    exit(1)

supabase: Client = create_client(url, key)

def update_master_password():
    email = "clebnho@gmail.com"
    new_password = "LiaclawPro2026!" # Senha forte e segura
    
    try:
        # Lista todos os usuários
        users_resp = supabase.auth.admin.list_users()
        print(f"--- Lista de Usuários no Auth ({len(users_resp)}) ---")
        found = False
        for user in users_resp:
            print(f"- {user.email} (ID: {user.id})")
            if user.email == email:
                found = True
        
        if not found:
            print(f"\n⚠️ {email} NÃO está no Supabase Auth. Criando usuário...")
            supabase.auth.admin.create_user({
                "email": email,
                "password": new_password,
                "email_confirm": True,
                "user_metadata": { "role": "MASTER_ADMIN" }
            })
            print(f"✅ Usuário {email} CRIADO com sucesso!")
        else:
            # Se encontrou, apenas atualiza
            for user in users_resp:
                if user.email == email:
                    supabase.auth.admin.update_user_by_id(user.id, { "password": new_password })
                    print(f"✅ Senha de {email} ATUALIZADA com sucesso!")
                    break

        print(f"🔑 Senha configurada: {new_password}")

    except Exception as e:
        print(f"❌ Erro: {e}")

if __name__ == "__main__":
    update_master_password()
