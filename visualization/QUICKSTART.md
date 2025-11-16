# 🚀 Guia Rápido - Visualização MLP Titanic

## Passo a Passo

### 1️⃣ Exportar os Pesos
```bash
cd /Users/antoniolucena/Desktop/projeto-si
python export_mlp_weights.py
```

### 2️⃣ Iniciar o Servidor
```bash
cd visualization
./start_server.sh
```

Ou manualmente:
```bash
cd visualization
python -m http.server 8000
```

### 3️⃣ Abrir no Navegador
Acesse: **http://localhost:8000**

## 🎮 Controles

- **Mouse**: Rotacionar a visualização
- **Scroll**: Zoom in/out
- **Arrastar**: Mover a câmera
- **Preencher formulário**: Insira dados de um passageiro
- **Botão "Prever"**: Faz a predição e mostra ativações

## 📊 Exemplo de Uso

1. Preencha os campos:
   - Pclass: 1 (primeira classe)
   - Age: 25
   - SibSp: 0
   - Parch: 0
   - Fare: 100
   - Sex: Female
   - Embarked: S

2. Clique em "Prever Sobrevivência"

3. Observe:
   - A probabilidade de sobrevivência
   - As ativações propagando pela rede
   - Os neurônios brilhando conforme sua ativação

## ⚠️ Problemas Comuns

**Erro ao carregar modelo:**
- Verifique se `mlp_weights.json` existe em `visualization/`
- Execute `python export_mlp_weights.py` novamente

**CORS Error:**
- Certifique-se de usar um servidor HTTP (não abra o HTML diretamente)
- Use o script `start_server.sh` ou `python -m http.server`

**Visualização não aparece:**
- Verifique o console do navegador (F12)
- Certifique-se de ter WebGL habilitado

## 🎨 Dicas

- Desmarque "Mostrar Conexões" se a visualização estiver lenta
- Ajuste a velocidade de animação conforme necessário
- Use "Resetar Câmera" para voltar à vista inicial

