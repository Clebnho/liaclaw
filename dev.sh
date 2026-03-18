#!/bin/bash
# ============================================================
#  LIA CLAW — Dev Mode (Foreground)
# ============================================================

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$DIR"

echo "🚀 Iniciando LIA CLAW (Dashboard + Telegram Bot)..."
echo "🌐 Dashboard: http://localhost:3002"
echo "🤖 Telegram:  Ativo (Logs no terminal)"
echo ""

npx concurrently --kill-others \
  "npm run dev --prefix liaclaw-saas" \
  "npm run dev --prefix liaclaw-agent"
