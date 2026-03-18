#!/bin/bash
# ============================================================
#  LIA CLAW — Start All Services (PM2 Version)
# ============================================================

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo ""
echo "╔══════════════════════════════════════╗"
echo "║   🚀  LIA CLAW v3.0 — PM2 Startup     ║"
echo "╚══════════════════════════════════════╝"
echo ""

# Verifica se o PM2 está instalado
if ! command -v pm2 &> /dev/null
then
    echo "⚠️  PM2 não encontrado. Instalando..."
    npm install -g pm2
fi

# Para processos antigos se existirem no PM2
pm2 stop all 2>/dev/null
pm2 delete all 2>/dev/null

# Sobe os serviços via ecosystem
echo "📦 Iniciando ecossistema de processos..."
cd "$DIR"
pm2 start ecosystem.config.js

echo ""
echo "✅ Serviços LIA CLAW iniciados com sucesso!"
echo ""
echo "   🌐 Dashboard → http://localhost:3002"
echo "   🤖 Agente    → Ativo via PM2"
echo ""
echo "📋 Comandos úteis:"
echo "   pm2 status          - Ver estado dos serviços"
echo "   pm2 logs            - Ver logs em tempo real"
echo "   pm2 stop all        - Parar todos os serviços"
echo "   pm2 restart all     - Reiniciar sistema"
echo ""
