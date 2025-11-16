#!/bin/bash
# Script para iniciar o servidor HTTP local

echo "🚀 Iniciando servidor HTTP na porta 8000..."
echo "📂 Servindo arquivos de: $(pwd)"
echo ""
echo "🌐 Abra seu navegador em: http://localhost:8000"
echo ""
echo "Pressione Ctrl+C para parar o servidor"
echo ""

# Tenta usar Python 3 primeiro, depois Python 2
if command -v python3 &> /dev/null; then
    python3 -m http.server 8000
elif command -v python &> /dev/null; then
    python -m http.server 8000
else
    echo "❌ Erro: Python não encontrado!"
    echo "Por favor, instale Python ou use outro servidor HTTP"
    exit 1
fi

