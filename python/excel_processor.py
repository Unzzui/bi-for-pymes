#!/usr/bin/env python3
"""
Excel Processor para DataQuality BI
Procesador Python que analiza archivos Excel y genera métricas automáticas
"""

import pandas as pd
import numpy as np
import json
import sys
import os
from pathlib import Path
from typing import Dict, List, Any, Tuple
import argparse
from datetime import datetime, timedelta

def detect_column_types(df: pd.DataFrame) -> Dict[str, str]:
    """Detecta automáticamente los tipos de datos de cada columna"""
    column_types = {}
    
    for column in df.columns:
        series = df[column].dropna()
        
        if len(series) == 0:
            column_types[column] = 'unknown'
            continue
            
        # Detectar fechas
        if series.dtype == 'object':
            try:
                pd.to_datetime(series.head(100), errors='raise')
                column_types[column] = 'date'
                continue
            except:
                pass
        
        # Detectar números
        if pd.api.types.is_numeric_dtype(series):
            if series.dtype == 'int64' or (series % 1 == 0).all():
                column_types[column] = 'integer'
            else:
                column_types[column] = 'decimal'
        # Detectar texto
        else:
            column_types[column] = 'string'
    
    return column_types

def calculate_data_quality(df: pd.DataFrame) -> Dict[str, float]:
    """Calcula métricas de calidad de datos"""
    total_cells = len(df) * len(df.columns)
    
    if total_cells == 0:
        return {'completeness': 0, 'accuracy': 0, 'consistency': 0}
    
    # Completeness: porcentaje de valores no nulos
    non_null_cells = df.count().sum()
    completeness = non_null_cells / total_cells
    
    # Accuracy: estimación basada en valores válidos
    accuracy = 0.85  # Valor simulado - en producción sería más complejo
    
    # Consistency: estimación basada en patrones
    consistency = 0.92  # Valor simulado
    
    return {
        'completeness': completeness,
        'accuracy': accuracy,
        'consistency': consistency
    }

def suggest_metrics(df: pd.DataFrame, column_types: Dict[str, str]) -> List[Dict[str, Any]]:
    """Sugiere métricas automáticas basadas en los datos"""
    suggestions = []
    
    for column, col_type in column_types.items():
        if col_type in ['integer', 'decimal']:
            # Sugerir métricas numéricas
            suggestions.extend([
                {
                    'name': f'Total {column.title()}',
                    'type': 'sum',
                    'column': column,
                    'category': 'general'
                },
                {
                    'name': f'Promedio {column.title()}',
                    'type': 'avg',
                    'column': column,
                    'category': 'general'
                }
            ])
        elif col_type == 'string':
            # Sugerir métricas categóricas
            suggestions.append({
                'name': f'Conteo único {column.title()}',
                'type': 'count',
                'column': column,
                'category': 'categorical'
            })
    
    # Detectar columnas que podrían ser ventas/ingresos
    sales_keywords = ['venta', 'ingreso', 'revenue', 'sales', 'precio', 'total', 'importe']
    for column in df.columns:
        if any(keyword in column.lower() for keyword in sales_keywords):
            if column_types.get(column) in ['integer', 'decimal']:
                suggestions.append({
                    'name': f'Total Ventas ({column})',
                    'type': 'sum',
                    'column': column,
                    'category': 'sales'
                })
    
    return suggestions[:10]  # Limitar a 10 sugerencias

def suggest_charts(df: pd.DataFrame, column_types: Dict[str, str]) -> List[Dict[str, Any]]:
    """Sugiere gráficos automáticos basados en los datos"""
    charts = []
    
    numeric_columns = [col for col, type_ in column_types.items() if type_ in ['integer', 'decimal']]
    date_columns = [col for col, type_ in column_types.items() if type_ == 'date']
    categorical_columns = [col for col, type_ in column_types.items() if type_ == 'string']
    
    # Gráfico de líneas si hay fechas y números
    if date_columns and numeric_columns:
        charts.append({
            'type': 'line_chart',
            'columns': [date_columns[0], numeric_columns[0]],
            'title': f'Evolución de {numeric_columns[0].title()}',
            'description': f'Tendencia temporal de {numeric_columns[0]}'
        })
    
    # Gráfico de barras para categóricas y números
    if categorical_columns and numeric_columns:
        charts.append({
            'type': 'bar_chart',
            'columns': [categorical_columns[0], numeric_columns[0]],
            'title': f'{numeric_columns[0].title()} por {categorical_columns[0].title()}',
            'description': f'Distribución de {numeric_columns[0]} agrupado por {categorical_columns[0]}'
        })
    
    # Gráfico de torta para categorías
    if categorical_columns:
        charts.append({
            'type': 'pie_chart',
            'columns': [categorical_columns[0]],
            'title': f'Distribución de {categorical_columns[0].title()}',
            'description': f'Proporción de cada {categorical_columns[0]}'
        })
    
    return charts[:5]  # Limitar a 5 gráficos

def process_excel_file(file_path: str, organization_id: str) -> Dict[str, Any]:
    """Procesa un archivo Excel y retorna análisis completo"""
    
    try:
        # Leer el archivo Excel
        if file_path.endswith('.csv'):
            df = pd.read_csv(file_path)
        else:
            df = pd.read_excel(file_path)
        
        # Limpiar nombres de columnas
        df.columns = df.columns.str.strip()
        
        # Detectar tipos de columnas
        column_types = detect_column_types(df)
        
        # Calcular calidad de datos
        data_quality = calculate_data_quality(df)
        
        # Sugerir métricas
        suggested_metrics = suggest_metrics(df, column_types)
        
        # Sugerir gráficos
        suggested_charts = suggest_charts(df, column_types)
        
        # Crear esquema de información
        columns_info = []
        for column in df.columns:
            columns_info.append({
                'name': column,
                'type': column_types.get(column, 'unknown'),
                'nullable': bool(df[column].isnull().any()),
                'unique_count': int(df[column].nunique()),
                'sample_values': df[column].dropna().head(3).tolist()
            })
        
        result = {
            'success': True,
            'file_path': file_path,
            'organization_id': organization_id,
            'processing_timestamp': datetime.now().isoformat(),
            'columns_detected': columns_info,
            'row_count': int(len(df)),
            'column_count': int(len(df.columns)),
            'data_types': column_types,
            'data_quality': data_quality,
            'data_quality_score': round((data_quality['completeness'] + data_quality['accuracy'] + data_quality['consistency']) / 3 * 100, 2),
            'suggested_metrics': suggested_metrics,
            'suggested_charts': suggested_charts,
            'sample_data': df.head(5).to_dict('records'),  # Primeras 5 filas como ejemplo
            'statistics': {
                'numeric_columns': int(len([c for c in column_types.values() if c in ['integer', 'decimal']])),
                'text_columns': int(len([c for c in column_types.values() if c == 'string'])),
                'date_columns': int(len([c for c in column_types.values() if c == 'date'])),
                'total_cells': int(len(df) * len(df.columns)),
                'empty_cells': int(df.isnull().sum().sum())
            }
        }
        
        return result
        
    except Exception as e:
        return {
            'success': False,
            'error': str(e),
            'file_path': file_path,
            'organization_id': organization_id,
            'processing_timestamp': datetime.now().isoformat()
        }

def main():
    """Función principal del procesador"""
    parser = argparse.ArgumentParser(description='Procesar archivo Excel para DataQuality BI')
    parser.add_argument('--file', required=True, help='Ruta al archivo Excel')
    parser.add_argument('--org-id', required=True, help='ID de la organización')
    parser.add_argument('--output', help='Archivo de salida JSON (opcional)')
    
    args = parser.parse_args()
    
    if not os.path.exists(args.file):
        print(json.dumps({'success': False, 'error': f'File not found: {args.file}'}))
        sys.exit(1)
    
    # Procesar el archivo
    result = process_excel_file(args.file, args.org_id)
    
    # Guardar resultado si se especifica archivo de salida
    if args.output:
        with open(args.output, 'w', encoding='utf-8') as f:
            json.dump(result, f, indent=2, ensure_ascii=False)
    
    # Imprimir resultado en stdout para que Node.js pueda capturarlo
    print(json.dumps(result, ensure_ascii=False))

if __name__ == '__main__':
    main()