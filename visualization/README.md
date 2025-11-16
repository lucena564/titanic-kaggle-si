# Visualização Interativa 3D - MLP Titanic

Visualização interativa em 3D da rede neural MLP treinada no dataset Titanic, inspirada no projeto [Neural-Network-Visualisation](https://github.com/DFin/Neural-Network-Visualisation).

## 🎯 Funcionalidades

- **Visualização 3D Interativa**: Explore a arquitetura da rede neural em três dimensões
- **Propagação de Ativações**: Veja como os dados fluem através das camadas em tempo real
- **Predição em Tempo Real**: Insira dados de um passageiro e veja a predição de sobrevivência
- **Conexões Destacadas**: Visualize as conexões mais importantes entre neurônios
- **Controles Interativos**: Ajuste a visualização conforme sua preferência

## 📋 Pré-requisitos

- Python 3.7+
- Modelo MLP treinado (salvo em `artifacts/modelo_final.joblib`)
- Navegador web moderno (Chrome, Firefox, Safari, Edge)

## 🚀 Como Usar

### 1. Exportar os Pesos do Modelo

Primeiro, você precisa exportar os pesos do modelo treinado:

```bash
python export_mlp_weights.py
```

Isso criará o arquivo `visualization/mlp_weights.json` com os pesos e a arquitetura da rede.

### 2. Iniciar o Servidor Web

Você precisa servir os arquivos através de um servidor HTTP (não pode abrir diretamente o HTML devido a restrições CORS).

**Opção 1: Python**
```bash
cd visualization
python -m http.server 8000
```

**Opção 2: Node.js (se tiver instalado)**
```bash
cd visualization
npx http-server -p 8000
```

**Opção 3: PHP**
```bash
cd visualization
php -S localhost:8000
```

### 3. Abrir no Navegador

Abra seu navegador e acesse:
```
http://localhost:8000
```

## 🎮 Como Usar a Interface

1. **Entrada de Dados**: Preencha os campos no painel lateral:
   - **Pclass**: Classe do passageiro (1, 2 ou 3)
   - **Age**: Idade do passageiro
   - **SibSp**: Número de irmãos/cônjuges a bordo
   - **Parch**: Número de pais/filhos a bordo
   - **Fare**: Tarifa paga
   - **Sex**: Sexo (Male/Female)
   - **Embarked**: Porto de embarque (S, C ou Q)

2. **Fazer Predição**: Clique no botão "Prever Sobrevivência" ou pressione Enter em qualquer campo

3. **Explorar a Rede**: 
   - Use o mouse para rotacionar a visualização 3D
   - Scroll para zoom in/out
   - Arraste para mover a câmera

4. **Controles**:
   - **Mostrar Conexões**: Liga/desliga a visualização das conexões entre neurônios
   - **Mostrar Ativações**: Liga/desliga o destaque visual das ativações
   - **Velocidade de Animação**: Ajusta a velocidade da animação
   - **Resetar Câmera**: Volta a câmera para a posição inicial

## 📊 Arquitetura do Modelo

O modelo visualizado tem a seguinte arquitetura:
- **Entrada**: 10 features (após pré-processamento)
- **Camada Oculta 1**: 128 neurônios
- **Camada Oculta 2**: 64 neurônios
- **Saída**: 1 neurônio (probabilidade de sobrevivência)
- **Ativação**: ReLU nas camadas ocultas
- **Total de Parâmetros**: 9,729

## 🎨 Visualização

- **Cores das Camadas**:
  - Vermelho: Camada de entrada
  - Turquesa: Primeira camada oculta
  - Azul: Segunda camada oculta
  - Verde: Camada de saída

- **Conexões**:
  - Turquesa: Peso positivo
  - Vermelho: Peso negativo
  - Opacidade: Intensidade do peso

- **Neurônios**:
  - Tamanho: Proporcional à ativação
  - Brilho: Intensidade da ativação

## ⚠️ Notas Importantes

1. **Pré-processamento**: A interface atual faz uma normalização simplificada. Para resultados mais precisos, seria necessário implementar o mesmo preprocessor do scikit-learn no JavaScript ou usar uma API backend.

2. **Conexões**: Para manter a performance, apenas as top-3 conexões mais fortes por neurônio são mostradas.

3. **Compatibilidade**: Testado em navegadores modernos. Requer suporte a WebGL.

## 🔧 Estrutura de Arquivos

```
visualization/
├── index.html          # Interface HTML
├── style.css           # Estilos CSS
├── main.js             # Lógica JavaScript principal
├── mlp_weights.json    # Pesos do modelo (gerado)
└── README.md           # Este arquivo
```

## 📝 Licença

Este projeto é parte do Mini-Projeto MLP - Sistemas Inteligentes.

## 🙏 Créditos

Inspirado no projeto [Neural-Network-Visualisation](https://github.com/DFin/Neural-Network-Visualisation) por DFin.

