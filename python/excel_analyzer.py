#!/usr/bin/env python3
"""
Sistema inteligente de análisis de archivos Excel
Detecta automáticamente el tipo de datos y categoriza para generar dashboards especializados
"""

import pandas as pd
import numpy as np
import argparse
import json
import re
import os
from pathlib import Path
from typing import Dict, List, Any, Tuple
from datetime import datetime
import warnings
warnings.filterwarnings('ignore')

class ExcelIntelligentAnalyzer:
    """Analizador inteligente de Excel que categoriza datos automáticamente"""
    
    def __init__(self):
        self.dashboard_categories = {
            'ingresos': {
                'keywords': ['ingreso', 'venta', 'revenue', 'facturacion', 'cobro', 'income', 'sales'],
                'patterns': ['monto', 'precio', 'total', 'subtotal', 'valor', 'amount', 'price']
            },
            'costos': {
                'keywords': ['costo', 'gasto', 'expense', 'cost', 'pago', 'egreso', 'compra'],
                'patterns': ['costo_', 'gasto_', 'pago_', 'expense_', 'cost_']
            },
            'operacional': {
                'keywords': ['inventario', 'stock', 'producto', 'servicio', 'operacion', 'produccion'],
                'patterns': ['cantidad', 'units', 'qty', 'stock', 'inventory']
            },
            'recursos_humanos': {
                'keywords': ['empleado', 'trabajador', 'staff', 'employee', 'nomina', 'salario', 'sueldo'],
                'patterns': ['nombre', 'apellido', 'rut', 'dni', 'cedula', 'cargo', 'departamento']
            },
            'clientes': {
                'keywords': ['cliente', 'customer', 'contacto', 'lead', 'prospecto'],
                'patterns': ['email', 'telefono', 'direccion', 'empresa', 'company']
            }
        }
    
    def analyze_file(self, file_path: str, org_id: str) -> Dict[str, Any]:
        """Analiza un archivo Excel y retorna análisis completo"""
        try:
            result = {
                'success': True,
                'file_path': file_path,
                'organization_id': org_id,
                'analysis_timestamp': datetime.now().isoformat(),
                'dashboards_detected': [],
                'sheets_analysis': {},
                'general_stats': {},
                'recommendations': []
            }
            
            # Leer todas las hojas
            xl_file = pd.ExcelFile(file_path)
            
            for sheet_name in xl_file.sheet_names:
                print(f"Analizando hoja: {sheet_name}")
                df = pd.read_excel(file_path, sheet_name=sheet_name)
                
                if df.empty:
                    continue
                    
                sheet_analysis = self._analyze_sheet(df, sheet_name)
                result['sheets_analysis'][sheet_name] = sheet_analysis
                
                # Detectar categorías de dashboard para esta hoja
                categories = self._detect_dashboard_categories(df, sheet_name)
                for category in categories:
                    if category not in [d['type'] for d in result['dashboards_detected']]:
                        result['dashboards_detected'].append({
                            'type': category,
                            'sheets': [sheet_name],
                            'priority': self._calculate_priority(df, category),
                            'metrics_available': self._get_available_metrics(df, category)
                        })
                    else:
                        # Agregar hoja a categoría existente
                        for dashboard in result['dashboards_detected']:
                            if dashboard['type'] == category:
                                dashboard['sheets'].append(sheet_name)
                                break
            
            # Estadísticas generales
            result['general_stats'] = self._calculate_general_stats(result['sheets_analysis'])
            
            # Recomendaciones inteligentes
            result['recommendations'] = self._generate_recommendations(result)
            
            return result
            
        except Exception as e:
            return {
                'success': False,
                'error': str(e),
                'file_path': file_path,
                'organization_id': org_id
            }
    
    def _analyze_sheet(self, df: pd.DataFrame, sheet_name: str) -> Dict[str, Any]:
        """Analiza una hoja específica"""
        analysis = {
            'name': sheet_name,
            'rows': len(df),
            'columns': len(df.columns),
            'column_info': {},
            'data_types': {},
            'date_columns': [],
            'numeric_columns': [],
            'categorical_columns': [],
            'potential_keys': [],
            'data_quality_score': 0
        }
        
        for col in df.columns:
            col_info = {
                'type': str(df[col].dtype),
                'null_count': df[col].isnull().sum(),
                'null_percentage': (df[col].isnull().sum() / len(df)) * 100,
                'unique_values': df[col].nunique(),
                'sample_values': df[col].dropna().head(3).tolist()
            }
            
            # Detectar tipo de columna
            if pd.api.types.is_numeric_dtype(df[col]):
                analysis['numeric_columns'].append(col)
                col_info['min'] = df[col].min() if not df[col].isna().all() else None
                col_info['max'] = df[col].max() if not df[col].isna().all() else None
                col_info['mean'] = df[col].mean() if not df[col].isna().all() else None
            
            elif pd.api.types.is_datetime64_any_dtype(df[col]):
                analysis['date_columns'].append(col)
                col_info['date_range'] = {
                    'min': df[col].min().isoformat() if not df[col].isna().all() else None,
                    'max': df[col].max().isoformat() if not df[col].isna().all() else None
                }
            
            else:
                analysis['categorical_columns'].append(col)
                if col_info['unique_values'] == len(df) and col_info['null_count'] == 0:
                    analysis['potential_keys'].append(col)
            
            analysis['column_info'][col] = col_info
        
        # Calcular score de calidad de datos
        analysis['data_quality_score'] = self._calculate_quality_score(analysis)
        
        return analysis
    
    def _detect_dashboard_categories(self, df: pd.DataFrame, sheet_name: str) -> List[str]:
        """Detecta qué categorías de dashboard aplican para esta hoja"""
        categories = []
        
        # Convertir nombres de columnas y hoja a minúsculas para análisis
        sheet_lower = sheet_name.lower()
        columns_lower = [str(col).lower() for col in df.columns]
        all_text = sheet_lower + ' ' + ' '.join(columns_lower)
        
        for category, config in self.dashboard_categories.items():
            score = 0
            
            # Buscar keywords
            for keyword in config['keywords']:
                if keyword in all_text:
                    score += 2
            
            # Buscar patrones
            for pattern in config['patterns']:
                if any(pattern in col for col in columns_lower):
                    score += 1
            
            # Análisis específico por categoría
            if category == 'ingresos':
                if any('total' in col and any(pd.api.types.is_numeric_dtype(df[col]) for col in df.columns) for col in columns_lower):
                    score += 3
                if any('fecha' in col or 'date' in col for col in columns_lower):
                    score += 2
            
            elif category == 'recursos_humanos':
                if len([col for col in columns_lower if 'nombre' in col or 'name' in col]) > 0:
                    score += 3
                if any('salario' in col or 'salary' in col or 'sueldo' in col for col in columns_lower):
                    score += 2
            
            # Si el score es suficiente, agregar categoría
            if score >= 3:
                categories.append(category)
        
        return categories if categories else ['general']
    
    def _calculate_priority(self, df: pd.DataFrame, category: str) -> int:
        """Calcula prioridad del dashboard (1-10)"""
        base_score = 5
        
        # Más datos = más prioridad
        if len(df) > 1000:
            base_score += 2
        elif len(df) > 100:
            base_score += 1
        
        # Más columnas = más prioridad
        if len(df.columns) > 10:
            base_score += 2
        elif len(df.columns) > 5:
            base_score += 1
        
        # Categorías críticas tienen más prioridad
        if category in ['ingresos', 'costos']:
            base_score += 2
        
        return min(base_score, 10)
    
    def _get_available_metrics(self, df: pd.DataFrame, category: str) -> List[str]:
        """Obtiene métricas disponibles para una categoría"""
        metrics = []
        numeric_cols = [col for col in df.columns if pd.api.types.is_numeric_dtype(df[col])]
        date_cols = [col for col in df.columns if pd.api.types.is_datetime64_any_dtype(df[col])]
        
        if category == 'ingresos':
            if numeric_cols:
                metrics.extend(['revenue_total', 'revenue_avg', 'revenue_growth'])
            if date_cols:
                metrics.extend(['monthly_revenue', 'revenue_trend'])
        
        elif category == 'costos':
            if numeric_cols:
                metrics.extend(['cost_total', 'cost_avg', 'cost_by_category'])
        
        elif category == 'operacional':
            if numeric_cols:
                metrics.extend(['inventory_levels', 'production_metrics'])
        
        elif category == 'recursos_humanos':
            metrics.extend(['employee_count', 'department_distribution'])
            if numeric_cols:
                metrics.extend(['payroll_metrics'])
        
        elif category == 'clientes':
            metrics.extend(['customer_count', 'customer_segmentation'])
        
        return metrics
    
    def _calculate_quality_score(self, analysis: Dict[str, Any]) -> float:
        """Calcula score de calidad de datos (0-100)"""
        if analysis['rows'] == 0:
            return 0
        
        # Factores de calidad
        completeness = 100 - (sum(col['null_percentage'] for col in analysis['column_info'].values()) / len(analysis['column_info']))
        consistency = 100 if analysis['potential_keys'] else 80
        structure = min(100, (len(analysis['numeric_columns']) + len(analysis['date_columns'])) * 10)
        
        # Score promedio ponderado
        score = (completeness * 0.4) + (consistency * 0.3) + (structure * 0.3)
        return round(score, 2)
    
    def _calculate_general_stats(self, sheets_analysis: Dict[str, Any]) -> Dict[str, Any]:
        """Calcula estadísticas generales del archivo"""
        total_rows = sum(sheet['rows'] for sheet in sheets_analysis.values())
        total_columns = sum(sheet['columns'] for sheet in sheets_analysis.values())
        avg_quality = sum(sheet['data_quality_score'] for sheet in sheets_analysis.values()) / len(sheets_analysis) if sheets_analysis else 0
        
        return {
            'total_sheets': len(sheets_analysis),
            'total_rows': total_rows,
            'total_columns': total_columns,
            'avg_data_quality': round(avg_quality, 2),
            'has_date_data': any(sheet['date_columns'] for sheet in sheets_analysis.values()),
            'has_numeric_data': any(sheet['numeric_columns'] for sheet in sheets_analysis.values())
        }
    
    def _generate_recommendations(self, result: Dict[str, Any]) -> List[str]:
        """Genera recomendaciones inteligentes"""
        recommendations = []
        
        if result['general_stats']['avg_data_quality'] < 70:
            recommendations.append("Considera limpiar los datos para mejorar la calidad del análisis")
        
        if len(result['dashboards_detected']) > 3:
            recommendations.append("Se detectaron múltiples tipos de datos - considera separar en archivos especializados")
        
        if not result['general_stats']['has_date_data']:
            recommendations.append("Agregar columnas de fecha permitirá análisis temporales más detallados")
        
        if result['general_stats']['total_rows'] > 10000:
            recommendations.append("Gran volumen de datos - considera implementar filtros y segmentación")
        
        return recommendations

def main():
    parser = argparse.ArgumentParser(description='Análisis inteligente de Excel')
    parser.add_argument('--file', required=True, help='Ruta del archivo Excel')
    parser.add_argument('--org-id', required=True, help='ID de la organización')
    parser.add_argument('--output', help='Archivo de salida JSON (opcional)')
    
    args = parser.parse_args()
    
    analyzer = ExcelIntelligentAnalyzer()
    result = analyzer.analyze_file(args.file, args.org_id)
    
    # Output JSON
    json_output = json.dumps(result, indent=2, ensure_ascii=False)
    
    if args.output:
        with open(args.output, 'w', encoding='utf-8') as f:
            f.write(json_output)
    else:
        print(json_output)

if __name__ == '__main__':
    main()