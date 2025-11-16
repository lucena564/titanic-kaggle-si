// Three.js e OrbitControls estão disponíveis globalmente via CDN
// THREE - disponível globalmente
// THREE.OrbitControls - disponível globalmente após carregar OrbitControls.js

// Configuração
const CONFIG = {
    weightUrl: 'mlp_weights.json',
    neuronRadius: 0.08,
    layerSpacing: 2.5,
    connectionOpacity: 0.15,
    highlightOpacity: 0.6,
    animationSpeed: 1.0
};

// Variáveis globais
let scene, camera, renderer, controls;
let networkData = null;
let neurons = [];
let connections = [];
let activations = [];
let animationId = null;
let selectedNeuron = null;
let raycaster = null;
let mouse = new THREE.Vector2();

// Cores para diferentes camadas
const LAYER_COLORS = [
    0xFF6B6B, // Input - Vermelho
    0x4ECDC4, // Hidden 1 - Turquesa
    0x45B7D1, // Hidden 2 - Azul
    0x96CEB4, // Output - Verde
];

// Inicialização
async function init() {
    // Carrega os pesos do modelo
    try {
        console.log('Iniciando carregamento do modelo...');
        const response = await fetch(CONFIG.weightUrl);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        networkData = await response.json();
        console.log('Modelo carregado:', networkData);
        
        // Valida estrutura dos dados
        if (!networkData.architecture || !networkData.weights || !networkData.biases || !networkData.layer_sizes) {
            throw new Error('Estrutura de dados inválida. Verifique o arquivo JSON.');
        }
        
        console.log('Dados validados. Arquitetura:', networkData.architecture);
        
        // Inicializa Three.js primeiro
        initThreeJS();
        
        // Atualiza informações na UI
        updateModelInfo();
        
        // Cria a rede neural
        createNetwork();
        
        // Esconde loading
        const loadingEl = document.getElementById('loading');
        if (loadingEl) {
            loadingEl.style.display = 'none';
        }
        
        // Configura eventos
        setupEventListeners();
        
        // Inicia animação
        animate();
        
        console.log('Visualização inicializada com sucesso!');
    } catch (error) {
        console.error('Erro ao carregar modelo:', error);
        console.error('Stack trace:', error.stack);
        const loadingEl = document.getElementById('loading');
        if (loadingEl) {
            loadingEl.textContent = `Erro ao carregar modelo: ${error.message}`;
            loadingEl.style.color = '#FF6B6B';
        }
    }
}

function initThreeJS() {
    try {
        // Verifica se THREE está disponível
        if (typeof THREE === 'undefined') {
            throw new Error('Three.js não foi carregado. Verifique o importmap.');
        }
        
        const container = document.getElementById('canvas-container');
        const canvas = document.getElementById('network-canvas');
        
        if (!container || !canvas) {
            throw new Error('Elementos do DOM não encontrados');
        }
        
        // Scene
        scene = new THREE.Scene();
        scene.background = new THREE.Color(0x0a0a0a);
        
        // Camera
        const width = container.clientWidth;
        const height = container.clientHeight;
        camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
        camera.position.set(0, 0, 15);
        
        // Renderer
        renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
        renderer.setSize(width, height);
        renderer.setPixelRatio(window.devicePixelRatio);
        
        // Controls - verifica se OrbitControls está disponível
        // OrbitControls está disponível como THREE.OrbitControls quando carregado via CDN
        if (typeof THREE !== 'undefined' && THREE.OrbitControls) {
            controls = new THREE.OrbitControls(camera, renderer.domElement);
            controls.enableDamping = true;
            controls.dampingFactor = 0.05;
            controls.minDistance = 2;  // Zoom mais próximo
            controls.maxDistance = 100;  // Zoom mais distante
            controls.enablePan = true;  // Permite arrastar para mover
            controls.panSpeed = 0.8;
            controls.rotateSpeed = 0.5;
            controls.zoomSpeed = 1.2;
        } else {
            console.warn('OrbitControls não disponível. Usando controles básicos.');
            controls = null;
        }
        
        // Raycaster para seleção de neurônios
        raycaster = new THREE.Raycaster();
        
        // Lights
        const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
        scene.add(ambientLight);
        
        const directionalLight1 = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight1.position.set(10, 10, 10);
        scene.add(directionalLight1);
        
        const directionalLight2 = new THREE.DirectionalLight(0xffffff, 0.4);
        directionalLight2.position.set(-10, -10, -10);
        scene.add(directionalLight2);
        
        // Resize handler
        window.addEventListener('resize', onWindowResize);
        
        console.log('Three.js inicializado com sucesso');
    } catch (error) {
        console.error('Erro ao inicializar Three.js:', error);
        throw error;
    }
}

function createNetwork() {
    if (!networkData) return;
    
    const layerSizes = networkData.layer_sizes;
    const numLayers = layerSizes.length;
    
    // Limpa objetos anteriores
    neurons = [];
    connections = [];
    
    // Cria neurônios
    for (let layerIdx = 0; layerIdx < numLayers; layerIdx++) {
        const layerSize = layerSizes[layerIdx];
        const layerNeurons = [];
        const xPos = (layerIdx - (numLayers - 1) / 2) * CONFIG.layerSpacing;
        
        // Espaçamento vertical baseado no número de neurônios
        const maxNeurons = Math.max(...layerSizes);
        const spacing = maxNeurons > 10 ? 0.3 : 0.4;
        const totalHeight = (layerSize - 1) * spacing;
        const startY = totalHeight / 2;
        
        // Obtém bias para esta camada (se não for a camada de entrada)
        const layerBias = layerIdx > 0 ? networkData.biases[layerIdx - 1] : null;
        
        for (let neuronIdx = 0; neuronIdx < layerSize; neuronIdx++) {
            const yPos = startY - neuronIdx * spacing;
            const zPos = 0;
            
            // Cor baseada na camada
            const color = LAYER_COLORS[layerIdx % LAYER_COLORS.length];
            
            // Cria geometria do neurônio
            const geometry = new THREE.SphereGeometry(CONFIG.neuronRadius, 16, 16);
            const material = new THREE.MeshPhongMaterial({ 
                color: color,
                emissive: color,
                emissiveIntensity: 0.2
            });
            const neuron = new THREE.Mesh(geometry, material);
            neuron.position.set(xPos, yPos, zPos);
            
            // Armazena informações do neurônio
            const bias = layerBias ? layerBias[neuronIdx] : 0;
            neuron.userData = { 
                layerIdx, 
                neuronIdx, 
                activation: 0,
                bias: bias,
                isInput: layerIdx === 0,
                isOutput: layerIdx === numLayers - 1
            };
            
            // Torna o neurônio clicável
            neuron.userData.selectable = true;
            
            scene.add(neuron);
            layerNeurons.push(neuron);
        }
        
        neurons.push(layerNeurons);
    }
    
    // Cria conexões
    if (document.getElementById('show-connections').checked) {
        createConnections();
    }
}

function createConnections() {
    if (!networkData) return;
    
    const layerSizes = networkData.layer_sizes;
    const weights = networkData.weights;
    
    // Remove conexões antigas
    connections.forEach(conn => scene.remove(conn));
    connections = [];
    
    for (let layerIdx = 0; layerIdx < layerSizes.length - 1; layerIdx++) {
        const layerWeights = weights[layerIdx];
        const fromLayer = neurons[layerIdx];
        const toLayer = neurons[layerIdx + 1];
        
        // Mostra apenas as top-N conexões mais fortes por neurônio
        const topN = 3;
        
        for (let toIdx = 0; toIdx < toLayer.length; toIdx++) {
            // Obtém todos os pesos para este neurônio
            const incomingWeights = [];
            for (let fromIdx = 0; fromIdx < fromLayer.length; fromIdx++) {
                const weight = layerWeights[fromIdx][toIdx];
                incomingWeights.push({ fromIdx, weight: Math.abs(weight) });
            }
            
            // Ordena por magnitude e pega top-N
            incomingWeights.sort((a, b) => b.weight - a.weight);
            const topWeights = incomingWeights.slice(0, topN);
            
            // Cria conexões apenas para top-N
            topWeights.forEach(({ fromIdx, weight: absWeight }) => {
                const actualWeight = layerWeights[fromIdx][toIdx];
                const fromNeuron = fromLayer[fromIdx];
                const toNeuron = toLayer[toIdx];
                
                // Cria linha
                const points = [
                    new THREE.Vector3(fromNeuron.position.x, fromNeuron.position.y, fromNeuron.position.z),
                    new THREE.Vector3(toNeuron.position.x, toNeuron.position.y, toNeuron.position.z)
                ];
                const geometry = new THREE.BufferGeometry().setFromPoints(points);
                
                // Cor baseada no sinal do peso
                const color = actualWeight >= 0 ? 0x4ECDC4 : 0xFF6B6B;
                const material = new THREE.LineBasicMaterial({ 
                    color: color,
                    opacity: CONFIG.connectionOpacity * Math.min(absWeight * 10, 1),
                    transparent: true
                });
                
                const line = new THREE.Line(geometry, material);
                line.userData = { fromLayer: layerIdx, fromIdx, toIdx, weight: actualWeight };
                scene.add(line);
                connections.push(line);
            });
        }
    }
}

function updateActivations(inputValues) {
    if (!networkData) return;
    
    // Normaliza entrada (assumindo que já está normalizada pelo preprocessor)
    // Por enquanto, vamos usar os valores diretamente
    activations = [inputValues];
    
    const weights = networkData.weights;
    const biases = networkData.biases;
    const activation = networkData.architecture.activation;
    
    // Propaga através das camadas com animação
    animatePropagation(inputValues, weights, biases, activation);
}

function animatePropagation(inputValues, weights, biases, activation) {
    // Primeiro, reseta todas as ativações para 0
    neurons.forEach(layer => {
        layer.forEach(neuron => {
            neuron.userData.targetActivation = 0;
            neuron.userData.currentActivation = 0;
        });
    });
    
    // Calcula todas as ativações primeiro
    const allActivations = [inputValues];
    const allLogits = []; // Armazena logits (valores antes da ativação) para a última camada
    
    for (let layerIdx = 0; layerIdx < weights.length; layerIdx++) {
        const layerWeights = weights[layerIdx];
        const layerBiases = biases[layerIdx];
        const prevActivations = allActivations[allActivations.length - 1];
        const nextActivations = [];
        const nextLogits = [];
        
        for (let neuronIdx = 0; neuronIdx < layerBiases.length; neuronIdx++) {
            let sum = layerBiases[neuronIdx];
            
            for (let prevIdx = 0; prevIdx < prevActivations.length; prevIdx++) {
                sum += prevActivations[prevIdx] * layerWeights[prevIdx][neuronIdx];
            }
            
            // Armazena o logit (valor antes da ativação)
            nextLogits.push(sum);
            
            // Aplica função de ativação
            // Para a última camada (saída), MLPClassifier usa sigmoid para classificação binária
            // Para camadas ocultas, usa a função especificada (ReLU, tanh, etc.)
            let activated = 0;
            const isLastLayer = layerIdx === weights.length - 1;
            
            if (isLastLayer) {
                // Camada de saída: usa sigmoid para classificação binária
                activated = 1 / (1 + Math.exp(-sum));
            } else {
                // Camadas ocultas: usa a função de ativação especificada
                if (activation === 'relu') {
                    activated = Math.max(0, sum);
                } else if (activation === 'tanh') {
                    activated = Math.tanh(sum);
                } else if (activation === 'logistic') {
                    activated = 1 / (1 + Math.exp(-sum));
                }
            }
            
            nextActivations.push(activated);
        }
        
        allActivations.push(nextActivations);
        allLogits.push(nextLogits);
    }
    
    // Define ativações alvo para cada neurônio
    for (let layerIdx = 0; layerIdx < allActivations.length; layerIdx++) {
        const layerActivations = allActivations[layerIdx];
        const layerNeurons = neurons[layerIdx];
        
        for (let neuronIdx = 0; neuronIdx < layerNeurons.length; neuronIdx++) {
            layerNeurons[neuronIdx].userData.targetActivation = layerActivations[neuronIdx];
        }
    }
    
    // Armazena ativações finais
    activations = allActivations;
    
    // Inicia animação camada por camada
    animateLayerByLayer(0, CONFIG.animationSpeed);
}

function animateLayerByLayer(currentLayer, speed) {
    if (currentLayer >= neurons.length) {
        // Animação completa, atualiza visualização final
        updateNeuronVisualization();
        updateConnectionHighlights();
        
        // Calcula e atualiza probabilidade após animação completar
        updatePredictionResult();
        return;
    }
    
    const layerNeurons = neurons[currentLayer];
    const startTime = performance.now();
    const duration = 600 / speed; // Duração em ms por camada (mais rápido)
    
    // Salva valores iniciais
    layerNeurons.forEach(neuron => {
        neuron.userData.startActivation = neuron.userData.currentActivation || 0;
    });
    
    function animateFrame(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Easing function (ease-out cubic)
        const eased = 1 - Math.pow(1 - progress, 3);
        
        // Anima cada neurônio da camada
        for (let neuronIdx = 0; neuronIdx < layerNeurons.length; neuronIdx++) {
            const neuron = layerNeurons[neuronIdx];
            const targetActivation = neuron.userData.targetActivation || 0;
            const startActivation = neuron.userData.startActivation || 0;
            
            // Interpola entre valor inicial e alvo
            neuron.userData.currentActivation = startActivation + (targetActivation - startActivation) * eased;
            neuron.userData.activation = neuron.userData.currentActivation;
            
            // Atualiza visualização em tempo real
            if (document.getElementById('show-activations').checked) {
                const activation = neuron.userData.currentActivation;
                const scale = 1 + activation * 0.5;
                neuron.scale.set(scale, scale, scale);
                
                const material = neuron.material;
                const intensity = Math.min(activation * 2, 1);
                if (neuron !== selectedNeuron) {
                    material.emissiveIntensity = 0.2 + intensity * 0.8;
                }
            }
        }
        
        // Atualiza conexões destacadas para a camada anterior (que alimenta esta)
        if (currentLayer > 0) {
            updateConnectionHighlightsForLayer(currentLayer - 1);
        }
        
        if (progress < 1) {
            requestAnimationFrame(animateFrame);
        } else {
            // Esta camada terminou, garante valores finais
            layerNeurons.forEach(neuron => {
                neuron.userData.currentActivation = neuron.userData.targetActivation;
                neuron.userData.activation = neuron.userData.targetActivation;
            });
            
            // Pequeno delay entre camadas para ver a propagação
            setTimeout(() => {
                animateLayerByLayer(currentLayer + 1, speed);
            }, 50 / speed);
        }
    }
    
    requestAnimationFrame(animateFrame);
}

function updateConnectionHighlightsForLayer(layerIdx) {
    if (!networkData || layerIdx < 0) return;
    
    // Pega todas as conexões que vêm desta camada
    const layerConnections = connections.filter(conn => conn.userData.fromLayer === layerIdx);
    
    if (layerConnections.length === 0) return;
    
    // Usa as ativações atuais (que estão sendo animadas)
    const layerNeurons = neurons[layerIdx];
    const currentActivations = layerNeurons.map(neuron => neuron.userData.currentActivation || 0);
    
    layerConnections.forEach(conn => {
        const { fromIdx, toIdx, weight } = conn.userData;
        const fromActivation = currentActivations[fromIdx] || 0;
        const contribution = fromActivation * weight;
        
        const material = conn.material;
        const contributionMagnitude = Math.abs(contribution);
        material.opacity = CONFIG.connectionOpacity + Math.min(contributionMagnitude * 2, CONFIG.highlightOpacity);
    });
}

function resetAnimation() {
    // Reseta todas as ativações
    activations = [];
    
    // Reseta todos os neurônios
    neurons.forEach(layer => {
        layer.forEach(neuron => {
            neuron.userData.activation = 0;
            neuron.userData.currentActivation = 0;
            neuron.userData.targetActivation = 0;
            neuron.userData.startActivation = 0;
            
            // Reseta visualização
            neuron.scale.set(1, 1, 1);
            if (neuron !== selectedNeuron) {
                neuron.material.emissiveIntensity = 0.2;
            }
        });
    });
    
    // Reseta conexões
    connections.forEach(conn => {
        const material = conn.material;
        material.opacity = CONFIG.connectionOpacity;
    });
    
    // Reseta UI de predição
    document.getElementById('survival-prob').textContent = '-';
    document.getElementById('prediction').textContent = '-';
    document.getElementById('prediction').style.color = '';
    
    // Atualiza ativação do neurônio selecionado se houver
    if (selectedNeuron) {
        const activationEl = document.getElementById('neuron-activation');
        if (activationEl) {
            activationEl.textContent = '0.0000';
        }
    }
}

function updateNeuronVisualization() {
    if (!document.getElementById('show-activations').checked) {
        // Se ativações estão desabilitadas, reseta tudo
        neurons.forEach(layer => {
            layer.forEach(neuron => {
                neuron.scale.set(1, 1, 1);
                if (neuron !== selectedNeuron) {
                    neuron.material.emissiveIntensity = 0.2;
                }
            });
        });
        return;
    }
    
    for (let layerIdx = 0; layerIdx < neurons.length; layerIdx++) {
        const layerNeurons = neurons[layerIdx];
        const layerActivations = activations[layerIdx] || [];
        
        for (let neuronIdx = 0; neuronIdx < layerNeurons.length; neuronIdx++) {
            const neuron = layerNeurons[neuronIdx];
            const activation = layerActivations[neuronIdx] || 0;
            
            // Atualiza tamanho baseado na ativação
            const scale = 1 + activation * 0.5;
            neuron.scale.set(scale, scale, scale);
            
            // Atualiza emissividade baseado na ativação
            // Mas preserva alta emissividade se o neurônio estiver selecionado
            const material = neuron.material;
            const intensity = Math.min(activation * 2, 1);
            
            // Se não estiver selecionado, atualiza emissividade
            if (neuron !== selectedNeuron) {
                material.emissiveIntensity = 0.2 + intensity * 0.8;
            }
            
            neuron.userData.activation = activation;
            
            // Atualiza detalhes se este neurônio estiver selecionado
            if (neuron === selectedNeuron) {
                const activationEl = document.getElementById('neuron-activation');
                if (activationEl) {
                    activationEl.textContent = activation.toFixed(4);
                }
            }
        }
    }
}

function updateConnectionHighlights() {
    if (!networkData || activations.length === 0) return;
    
    // Destaca conexões com maior contribuição
    connections.forEach(conn => {
        const { fromLayer, fromIdx, toIdx, weight } = conn.userData;
        const fromActivation = activations[fromLayer]?.[fromIdx] || 0;
        const contribution = fromActivation * weight;
        
        const material = conn.material;
        // Opacidade baseada na contribuição (ativação * peso)
        const contributionMagnitude = Math.abs(contribution);
        material.opacity = CONFIG.connectionOpacity + Math.min(contributionMagnitude * 2, CONFIG.highlightOpacity);
        
        // Ajusta espessura da linha baseado na contribuição
        if (material.linewidth !== undefined) {
            material.linewidth = 1 + contributionMagnitude * 2;
        }
    });
}

function preprocessInput() {
    // Coleta valores do formulário
    const pclass = parseFloat(document.getElementById('pclass').value);
    const age = parseFloat(document.getElementById('age').value);
    const sibsp = parseFloat(document.getElementById('sibsp').value);
    const parch = parseFloat(document.getElementById('parch').value);
    const fare = parseFloat(document.getElementById('fare').value);
    const sex = document.getElementById('sex').value;
    const embarked = document.getElementById('embarked').value;
    
    // Simula pré-processamento básico
    // Em produção, você precisaria usar o mesmo preprocessor do scikit-learn
    // Por enquanto, fazemos uma normalização simples
    
    // Normalização manual (valores aproximados)
    const normalized = [
        (pclass - 2) / 1,           // Pclass normalizado
        (age - 30) / 15,            // Age normalizado
        (sibsp - 1) / 2,            // SibSp normalizado
        (parch - 0.5) / 1.5,        // Parch normalizado
        (fare - 30) / 50,           // Fare normalizado
        sex === 'male' ? 1 : -1,    // Sex (male=1, female=-1)
        sex === 'female' ? 1 : -1,  // Sex one-hot
        embarked === 'S' ? 1 : -1,  // Embarked S
        embarked === 'C' ? 1 : -1,  // Embarked C
        embarked === 'Q' ? 1 : -1   // Embarked Q
    ];
    
    return normalized;
}

function updatePredictionResult() {
    // Obtém probabilidade de sobrevivência (última camada)
    // O MLPClassifier do scikit-learn aplica sigmoid automaticamente na saída para classificação binária
    // Na nossa implementação, já aplicamos sigmoid na última camada durante o cálculo
    const output = activations[activations.length - 1];
    const survivalProb = output && output.length > 0 ? output[0] : 0.5;
    
    // Atualiza UI
    const probPercent = (survivalProb * 100).toFixed(1);
    document.getElementById('survival-prob').textContent = probPercent + '%';
    
    const prediction = survivalProb > 0.5 ? 'Sobreviveu ✓' : 'Não Sobreviveu ✗';
    const predictionColor = survivalProb > 0.5 ? '#4ECDC4' : '#FF6B6B';
    document.getElementById('prediction').textContent = prediction;
    document.getElementById('prediction').style.color = predictionColor;
}

function predict() {
    const input = preprocessInput();
    updateActivations(input);
    // A probabilidade será atualizada automaticamente quando a animação completar
}

function updateModelInfo() {
    if (!networkData) {
        console.warn('networkData não está disponível');
        return;
    }
    
    try {
        const arch = networkData.architecture;
        const layerSizes = networkData.layer_sizes;
        
        if (!arch || !layerSizes) {
            console.error('Dados de arquitetura incompletos');
            return;
        }
        
        const archStr = layerSizes.join(' → ');
        
        const archInfoEl = document.getElementById('arch-info');
        const activationInfoEl = document.getElementById('activation-info');
        const paramsInfoEl = document.getElementById('params-info');
        
        if (archInfoEl) archInfoEl.textContent = archStr;
        if (activationInfoEl) activationInfoEl.textContent = arch.activation ? arch.activation.toUpperCase() : 'N/A';
        if (paramsInfoEl) paramsInfoEl.textContent = arch.total_params ? arch.total_params.toLocaleString() : 'N/A';
    } catch (error) {
        console.error('Erro ao atualizar informações do modelo:', error);
    }
}

function setupEventListeners() {
    // Botão de predição
    document.getElementById('predict-btn').addEventListener('click', predict);
    
    // Controles de visualização
    document.getElementById('show-connections').addEventListener('change', (e) => {
        if (e.target.checked) {
            createConnections();
        } else {
            connections.forEach(conn => scene.remove(conn));
            connections = [];
        }
    });
    
    document.getElementById('show-activations').addEventListener('change', (e) => {
        if (!e.target.checked) {
            // Reseta tamanhos dos neurônios
            neurons.forEach(layer => {
                layer.forEach(neuron => {
                    neuron.scale.set(1, 1, 1);
                    neuron.material.emissiveIntensity = 0.2;
                });
            });
        }
    });
    
    document.getElementById('animation-speed').addEventListener('input', (e) => {
        CONFIG.animationSpeed = parseFloat(e.target.value);
        document.getElementById('speed-value').textContent = CONFIG.animationSpeed.toFixed(1) + 'x';
    });
    
    document.getElementById('reset-camera').addEventListener('click', () => {
        // Reseta a câmera
        camera.position.set(0, 0, 15);
        if (controls) {
            controls.reset();
        }
        
        // Reinicia a animação - reseta todas as ativações
        resetAnimation();
    });
    
    // Botão fechar detalhes do neurônio
    const closeBtn = document.getElementById('close-neuron-details');
    if (closeBtn) {
        closeBtn.addEventListener('click', closeNeuronDetails);
    }
    
    // Enter nos inputs também faz predição
    document.querySelectorAll('#input-controls input, #input-controls select').forEach(input => {
        input.addEventListener('change', predict);
    });
    
    // Event listeners para seleção de neurônios
    const canvas = document.getElementById('network-canvas');
    if (canvas) {
        canvas.addEventListener('click', onCanvasClick);
        canvas.addEventListener('mousemove', onCanvasMouseMove);
    }
}

function animate() {
    animationId = requestAnimationFrame(animate);
    
    if (controls && controls.update) {
        controls.update();
    }
    
    if (renderer && scene && camera) {
        renderer.render(scene, camera);
    }
}

function onWindowResize() {
    const container = document.getElementById('canvas-container');
    const width = container.clientWidth;
    const height = container.clientHeight;
    
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
}

// Funções para seleção e visualização de neurônios
function onCanvasClick(event) {
    if (!raycaster || !camera) return;
    
    const canvas = event.target;
    const rect = canvas.getBoundingClientRect();
    
    // Calcula posição do mouse em coordenadas normalizadas (-1 a +1)
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    
    // Atualiza raycaster
    raycaster.setFromCamera(mouse, camera);
    
    // Encontra interseções com neurônios
    const allNeurons = neurons.flat();
    const intersects = raycaster.intersectObjects(allNeurons);
    
    if (intersects.length > 0) {
        const clickedNeuron = intersects[0].object;
        selectNeuron(clickedNeuron);
    } else {
        closeNeuronDetails();
    }
}

function onCanvasMouseMove(event) {
    if (!raycaster || !camera) return;
    
    const canvas = event.target;
    const rect = canvas.getBoundingClientRect();
    
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    
    raycaster.setFromCamera(mouse, camera);
    
    // Muda cursor quando sobre um neurônio
    const allNeurons = neurons.flat();
    const intersects = raycaster.intersectObjects(allNeurons);
    
    canvas.style.cursor = intersects.length > 0 ? 'pointer' : 'default';
}

function selectNeuron(neuron) {
    // Remove seleção anterior
    if (selectedNeuron) {
        selectedNeuron.material.emissiveIntensity = 0.2;
    }
    
    // Seleciona novo neurônio
    selectedNeuron = neuron;
    neuron.material.emissiveIntensity = 1.0; // Destaca o neurônio selecionado
    
    // Mostra detalhes
    showNeuronDetails(neuron);
}

function closeNeuronDetails() {
    if (selectedNeuron) {
        selectedNeuron.material.emissiveIntensity = 0.2;
        selectedNeuron = null;
    }
    
    const detailsSection = document.getElementById('neuron-details-section');
    if (detailsSection) {
        detailsSection.style.display = 'none';
    }
}

function showNeuronDetails(neuron) {
    const userData = neuron.userData;
    const layerIdx = userData.layerIdx;
    const neuronIdx = userData.neuronIdx;
    
    // Atualiza informações básicas
    const layerName = layerIdx === 0 ? 'Entrada' : 
                      layerIdx === neurons.length - 1 ? 'Saída' : 
                      `Oculta ${layerIdx}`;
    document.getElementById('neuron-layer').textContent = layerName;
    document.getElementById('neuron-index').textContent = neuronIdx;
    document.getElementById('neuron-activation').textContent = 
        userData.activation !== undefined ? userData.activation.toFixed(4) : '0.0000';
    document.getElementById('neuron-bias').textContent = 
        userData.bias !== undefined ? userData.bias.toFixed(4) : 'N/A';
    
    // Função de ativação
    const activationFn = networkData.architecture.activation;
    document.getElementById('neuron-activation-fn').textContent = 
        activationFn ? activationFn.toUpperCase() : 'N/A';
    
    // Conexões de entrada
    const incomingDiv = document.getElementById('incoming-connections');
    incomingDiv.innerHTML = '';
    
    if (layerIdx > 0) {
        const prevLayer = neurons[layerIdx - 1];
        const weights = networkData.weights[layerIdx - 1];
        
        const connectionsList = [];
        for (let prevIdx = 0; prevIdx < prevLayer.length; prevIdx++) {
            const weight = weights[prevIdx][neuronIdx];
            connectionsList.push({
                fromNeuron: prevIdx,
                weight: weight
            });
        }
        
        // Ordena por magnitude do peso
        connectionsList.sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight));
        
        // Mostra top 10 conexões mais fortes
        const topConnections = connectionsList.slice(0, 10);
        topConnections.forEach(conn => {
            const div = document.createElement('div');
            div.style.padding = '2px 0';
            div.style.borderBottom = '1px solid #3a3a3a';
            const weightColor = conn.weight >= 0 ? '#4ECDC4' : '#FF6B6B';
            div.innerHTML = `
                Neurônio ${conn.fromNeuron} → 
                <span style="color: ${weightColor}">${conn.weight.toFixed(4)}</span>
            `;
            incomingDiv.appendChild(div);
        });
        
        if (connectionsList.length > 10) {
            const moreDiv = document.createElement('div');
            moreDiv.style.padding = '5px 0';
            moreDiv.style.color = '#888';
            moreDiv.textContent = `... e mais ${connectionsList.length - 10} conexões`;
            incomingDiv.appendChild(moreDiv);
        }
    } else {
        incomingDiv.innerHTML = '<div style="color: #888;">Camada de entrada (sem conexões de entrada)</div>';
    }
    
    // Conexões de saída
    const outgoingDiv = document.getElementById('outgoing-connections');
    outgoingDiv.innerHTML = '';
    
    if (layerIdx < neurons.length - 1) {
        const nextLayer = neurons[layerIdx + 1];
        const weights = networkData.weights[layerIdx];
        
        const connectionsList = [];
        for (let nextIdx = 0; nextIdx < nextLayer.length; nextIdx++) {
            const weight = weights[neuronIdx][nextIdx];
            connectionsList.push({
                toNeuron: nextIdx,
                weight: weight
            });
        }
        
        // Ordena por magnitude do peso
        connectionsList.sort((a, b) => Math.abs(b.weight) - Math.abs(a.weight));
        
        // Mostra top 10 conexões mais fortes
        const topConnections = connectionsList.slice(0, 10);
        topConnections.forEach(conn => {
            const div = document.createElement('div');
            div.style.padding = '2px 0';
            div.style.borderBottom = '1px solid #3a3a3a';
            const weightColor = conn.weight >= 0 ? '#4ECDC4' : '#FF6B6B';
            div.innerHTML = `
                → Neurônio ${conn.toNeuron} 
                <span style="color: ${weightColor}">${conn.weight.toFixed(4)}</span>
            `;
            outgoingDiv.appendChild(div);
        });
        
        if (connectionsList.length > 10) {
            const moreDiv = document.createElement('div');
            moreDiv.style.padding = '5px 0';
            moreDiv.style.color = '#888';
            moreDiv.textContent = `... e mais ${connectionsList.length - 10} conexões`;
            outgoingDiv.appendChild(moreDiv);
        }
    } else {
        outgoingDiv.innerHTML = '<div style="color: #888;">Camada de saída (sem conexões de saída)</div>';
    }
    
    // Mostra a seção de detalhes
    const detailsSection = document.getElementById('neuron-details-section');
    if (detailsSection) {
        detailsSection.style.display = 'block';
        // Scroll para a seção
        detailsSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
}

// Inicializa quando a página carrega
// Aguarda o DOM e os scripts estarem prontos
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        // Pequeno delay para garantir que Three.js e OrbitControls estão carregados
        setTimeout(init, 100);
    });
} else {
    // DOM já está pronto, aguarda um pouco para garantir que scripts estão carregados
    setTimeout(init, 100);
}

