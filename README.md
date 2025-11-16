# Mini-Projeto MLP - Titanic

Projeto de classificação de sobrevivência no Titanic usando Multi-Layer Perceptron (MLP) com visualização interativa 3D.

## 📋 Pré-requisitos

- Python 3.12 ou superior
- Navegador web moderno (Chrome, Firefox, Safari, Edge)

## 🚀 Instalação e Execução

### 1. Instalar Dependências

```bash
pip install -r requirements.txt
```

### 2. Executar a Visualização Interativa

O modelo já está treinado e salvo na pasta `artifacts/`. Para visualizar:

```bash
# Exportar os pesos do modelo (se necessário)
python export_mlp_weights.py

# Iniciar o servidor web
cd visualization
./start_server.sh
```

Depois, abra seu navegador em: **http://localhost:8000**

### 3. Treinar o Modelo do Zero (Opcional)

Se quiser treinar o modelo novamente, execute o notebook Jupyter:

```bash
jupyter notebook MiniProjeto_MLP_Titanic.ipynb
```

Execute todas as células do notebook para:
- Carregar e processar os dados
- Treinar o modelo MLP
- Gerar visualizações e métricas
- Salvar o modelo em `artifacts/modelo_final.joblib`

## 📁 Estrutura do Projeto

```
projeto-si/
├── MiniProjeto_MLP_Titanic.ipynb  # Notebook principal
├── export_mlp_weights.py           # Script para exportar pesos
├── requirements.txt                # Dependências Python
├── artifacts/                      # Modelo treinado e resultados
│   ├── modelo_final.joblib
│   ├── melhores_parametros.json
│   └── *.png (visualizações)
├── visualization/                  # Visualização interativa 3D
│   ├── index.html
│   ├── main.js
│   ├── style.css
│   └── mlp_weights.json
└── titanic/                       # Dataset
    └── train.csv
```

## 📊 Modelo

- **Arquitetura**: 10 → 128 → 64 → 1
- **Ativação**: ReLU (ocultas) + Sigmoid (saída)
- **Total de parâmetros**: 9,729
- **Acurácia no teste**: ~76.7%

## 📝 Notas

- O modelo treinado já está disponível em `artifacts/modelo_final.joblib`
- As visualizações do treinamento estão em `artifacts/*.png`
- Para usar a visualização, é necessário exportar os pesos primeiro com `export_mlp_weights.py`

