"""
Script para exportar os pesos do modelo MLP treinado em formato JSON
para uso na visualização interativa 3D.
Também exporta informações do preprocessor para uso na interface web.
"""

import json
import joblib
import numpy as np
import pandas as pd
from pathlib import Path

def export_mlp_weights(model_path, output_path):
    """
    Exporta os pesos e bias do modelo MLP para formato JSON.
    
    Parameters:
    -----------
    model_path : str
        Caminho para o modelo salvo (.joblib)
    output_path : str
        Caminho para salvar o arquivo JSON com os pesos
    """
    # Carrega o modelo
    print(f"Carregando modelo de {model_path}...")
    pipeline = joblib.load(model_path)
    
    # Extrai o MLP do pipeline
    mlp = pipeline.named_steps['mlp']
    preprocessor = pipeline.named_steps['prep']
    
    # Obtém informações da arquitetura
    n_input = mlp.n_features_in_
    hidden_sizes = list(mlp.hidden_layer_sizes)
    n_output = mlp.n_outputs_
    activation = mlp.activation
    
    print(f"Arquitetura: {n_input} -> {hidden_sizes} -> {n_output}")
    print(f"Ativação: {activation}")
    
    # Extrai pesos e bias de cada camada
    weights = []
    biases = []
    
    # Camada de entrada para primeira camada oculta
    if len(mlp.coefs_) > 0:
        for i, (coef, intercept) in enumerate(zip(mlp.coefs_, mlp.intercepts_)):
            # Converte para lista (JSON serializable)
            weights.append(coef.tolist())
            biases.append(intercept.tolist())
    
    # Extrai informações do preprocessor para normalização
    # Obtém estatísticas de normalização das features numéricas
    preprocessor_info = {}
    try:
        # Tenta obter informações do StandardScaler
        numeric_transformer = preprocessor.named_transformers_['num']
        scaler = numeric_transformer.named_steps['scaler']
        preprocessor_info['numeric_mean'] = scaler.mean_.tolist()
        preprocessor_info['numeric_scale'] = scaler.scale_.tolist()
        preprocessor_info['numeric_features'] = preprocessor.transformers_[0][2]
    except:
        print("Aviso: Não foi possível extrair informações do preprocessor")
    
    # Cria estrutura de dados para exportação
    export_data = {
        "architecture": {
            "input_size": int(n_input),
            "hidden_sizes": [int(s) for s in hidden_sizes],
            "output_size": int(n_output),
            "activation": activation,
            "total_params": int(sum([w.size + b.size for w, b in zip(mlp.coefs_, mlp.intercepts_)]))
        },
        "weights": weights,
        "biases": biases,
        "layer_sizes": [int(n_input)] + [int(s) for s in hidden_sizes] + [int(n_output)],
        "preprocessor": preprocessor_info
    }
    
    # Salva em JSON
    output_path = Path(output_path)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    
    with open(output_path, 'w') as f:
        json.dump(export_data, f, indent=2)
    
    print(f"\nPesos exportados com sucesso para: {output_path}")
    print(f"Total de camadas: {len(weights)}")
    print(f"Total de parâmetros: {export_data['architecture']['total_params']}")
    
    return export_data

if __name__ == "__main__":
    # Caminhos
    model_path = "artifacts/modelo_final.joblib"
    output_path = "visualization/mlp_weights.json"
    
    # Exporta os pesos
    export_mlp_weights(model_path, output_path)

