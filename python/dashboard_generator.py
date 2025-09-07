#!/usr/bin/env python3
"""
Generador inteligente de dashboards especializados
Crea múltiples dashboards basados en el análisis de datos
"""

import pandas as pd
import numpy as np
import json
import argparse
from datetime import datetime, timedelta
from typing import Dict, List, Any
import warnings
warnings.filterwarnings('ignore')

class DashboardGenerator:
    """Genera dashboards especializados según categoría de datos"""
    
    def __init__(self):
        self.dashboard_templates = {
            'ingresos': self._generate_revenue_dashboard,
            'costos': self._generate_costs_dashboard,
            'operacional': self._generate_operational_dashboard,
            'recursos_humanos': self._generate_hr_dashboard,
            'clientes': self._generate_customers_dashboard,
            'general': self._generate_general_dashboard
        }
    
    def generate_dashboards(self, file_path: str, analysis_result: Dict[str, Any]) -> Dict[str, Any]:
        """Genera todos los dashboards detectados"""
        result = {
            'success': True,
            'file_path': file_path,
            'organization_id': analysis_result.get('organization_id'),
            'dashboards': {},
            'generation_timestamp': datetime.now().isoformat()
        }
        
        try:
            # Leer archivo Excel
            xl_file = pd.ExcelFile(file_path)
            
            # Generar dashboard para cada categoría detectada
            for dashboard_info in analysis_result.get('dashboards_detected', []):
                dashboard_type = dashboard_info['type']
                sheets_to_use = dashboard_info['sheets']
                
                print(f"Generando dashboard: {dashboard_type}")
                
                # Combinar datos de hojas relevantes
                combined_data = self._combine_sheets_data(xl_file, sheets_to_use)
                
                if combined_data.empty:
                    continue
                
                # Generar dashboard específico
                if dashboard_type in self.dashboard_templates:
                    dashboard_data = self.dashboard_templates[dashboard_type](
                        combined_data, dashboard_info, analysis_result
                    )
                    result['dashboards'][dashboard_type] = dashboard_data
            
            return result
            
        except Exception as e:
            return {
                'success': False,
                'error': str(e),
                'file_path': file_path
            }
    
    def _combine_sheets_data(self, xl_file, sheet_names: List[str]) -> pd.DataFrame:
        """Combina datos de múltiples hojas"""
        combined_df = pd.DataFrame()
        
        for sheet_name in sheet_names:
            try:
                df = pd.read_excel(xl_file, sheet_name=sheet_name)
                if not df.empty:
                    df['_source_sheet'] = sheet_name
                    if combined_df.empty:
                        combined_df = df
                    else:
                        # Intentar concat si tienen columnas similares
                        try:
                            combined_df = pd.concat([combined_df, df], ignore_index=True, sort=False)
                        except:
                            # Si no se puede concatenar, usar la primera hoja
                            pass
            except Exception as e:
                print(f"Error leyendo hoja {sheet_name}: {e}")
                continue
        
        return combined_df
    
    def _generate_revenue_dashboard(self, df: pd.DataFrame, dashboard_info: Dict, analysis: Dict) -> Dict[str, Any]:
        """Genera dashboard de ingresos"""
        dashboard = {
            'type': 'ingresos',
            'title': 'Dashboard de Ingresos y Ventas',
            'description': 'Análisis completo de ingresos, ventas y tendencias financieras',
            'kpis': [],
            'charts': [],
            'metrics': [],
            'insights': []
        }
        
        # Detectar columnas relevantes
        numeric_cols = [col for col in df.columns if pd.api.types.is_numeric_dtype(df[col])]
        date_cols = [col for col in df.columns if pd.api.types.is_datetime64_any_dtype(df[col]) or 'fecha' in str(col).lower() or 'date' in str(col).lower()]
        
        # KPIs principales
        if numeric_cols:
            revenue_cols = [col for col in numeric_cols if any(keyword in str(col).lower() 
                          for keyword in ['ingreso', 'venta', 'revenue', 'total', 'monto', 'valor'])]
            
            if revenue_cols:
                main_revenue_col = revenue_cols[0]
                total_revenue = df[main_revenue_col].sum()
                avg_revenue = df[main_revenue_col].mean()
                
                dashboard['kpis'].extend([
                    {
                        'id': 'total_revenue',
                        'title': 'Ingresos Totales',
                        'value': f"${total_revenue:,.0f}",
                        'format': 'currency',
                        'trend': self._calculate_trend(df, main_revenue_col, date_cols),
                        'color': 'success'
                    },
                    {
                        'id': 'avg_revenue',
                        'title': 'Ingreso Promedio',
                        'value': f"${avg_revenue:,.0f}",
                        'format': 'currency',
                        'color': 'primary'
                    }
                ])
                
                # Gráficos de ingresos
                if date_cols:
                    date_col = date_cols[0]
                    # Crear gráfico temporal
                    temporal_data = self._create_temporal_chart(df, date_col, main_revenue_col)
                    dashboard['charts'].append({
                        'type': 'line',
                        'title': 'Evolución de Ingresos',
                        'data': temporal_data,
                        'config': {
                            'xAxis': 'period',
                            'yAxis': 'value',
                            'color': 'hsl(var(--chart-1))'
                        }
                    })
        
        # Análisis por categorías si existe
        category_cols = [col for col in df.columns if any(keyword in str(col).lower() 
                        for keyword in ['categoria', 'category', 'tipo', 'type', 'producto', 'servicio'])]
        
        if category_cols and numeric_cols:
            category_col = category_cols[0]
            revenue_col = revenue_cols[0] if revenue_cols else numeric_cols[0]
            
            category_analysis = df.groupby(category_col)[revenue_col].sum().reset_index()
            category_analysis = category_analysis.sort_values(revenue_col, ascending=False).head(10)
            
            dashboard['charts'].append({
                'type': 'bar',
                'title': f'Ingresos por {category_col}',
                'data': [
                    {'name': row[category_col], 'value': row[revenue_col]} 
                    for _, row in category_analysis.iterrows()
                ],
                'config': {
                    'xAxis': 'name',
                    'yAxis': 'value',
                    'color': 'hsl(var(--chart-2))'
                }
            })
        
        # Insights inteligentes
        dashboard['insights'] = self._generate_revenue_insights(df, numeric_cols, date_cols)
        
        return dashboard
    
    def _generate_costs_dashboard(self, df: pd.DataFrame, dashboard_info: Dict, analysis: Dict) -> Dict[str, Any]:
        """Genera dashboard de costos"""
        dashboard = {
            'type': 'costos',
            'title': 'Dashboard de Costos y Gastos',
            'description': 'Control y análisis de costos operativos y gastos',
            'kpis': [],
            'charts': [],
            'metrics': [],
            'insights': []
        }
        
        numeric_cols = [col for col in df.columns if pd.api.types.is_numeric_dtype(df[col])]
        cost_cols = [col for col in numeric_cols if any(keyword in str(col).lower() 
                    for keyword in ['costo', 'gasto', 'cost', 'expense', 'pago'])]
        
        if cost_cols:
            main_cost_col = cost_cols[0]
            total_costs = df[main_cost_col].sum()
            avg_costs = df[main_cost_col].mean()
            
            dashboard['kpis'].extend([
                {
                    'id': 'total_costs',
                    'title': 'Costos Totales',
                    'value': f"${total_costs:,.0f}",
                    'format': 'currency',
                    'color': 'warning'
                },
                {
                    'id': 'avg_costs',
                    'title': 'Costo Promedio',
                    'value': f"${avg_costs:,.0f}",
                    'format': 'currency',
                    'color': 'secondary'
                }
            ])
            
            # Distribución de costos
            if len(cost_cols) > 1:
                cost_distribution = []
                for col in cost_cols[:5]:  # Top 5 categorías
                    cost_distribution.append({
                        'name': col.replace('_', ' ').title(),
                        'value': df[col].sum()
                    })
                
                dashboard['charts'].append({
                    'type': 'pie',
                    'title': 'Distribución de Costos',
                    'data': cost_distribution,
                    'config': {
                        'colors': ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))']
                    }
                })
        
        dashboard['insights'] = self._generate_cost_insights(df, cost_cols)
        return dashboard
    
    def _generate_operational_dashboard(self, df: pd.DataFrame, dashboard_info: Dict, analysis: Dict) -> Dict[str, Any]:
        """Genera dashboard operacional"""
        dashboard = {
            'type': 'operacional',
            'title': 'Dashboard Operacional',
            'description': 'Métricas operativas, inventarios y producción',
            'kpis': [],
            'charts': [],
            'metrics': [],
            'insights': []
        }
        
        numeric_cols = [col for col in df.columns if pd.api.types.is_numeric_dtype(df[col])]
        
        # Buscar columnas de inventario/stock
        inventory_cols = [col for col in numeric_cols if any(keyword in str(col).lower() 
                         for keyword in ['stock', 'inventario', 'cantidad', 'qty', 'units'])]
        
        if inventory_cols:
            stock_col = inventory_cols[0]
            total_inventory = df[stock_col].sum()
            avg_stock = df[stock_col].mean()
            
            dashboard['kpis'].extend([
                {
                    'id': 'total_inventory',
                    'title': 'Inventario Total',
                    'value': f"{total_inventory:,.0f}",
                    'format': 'number',
                    'color': 'info'
                },
                {
                    'id': 'avg_stock',
                    'title': 'Stock Promedio',
                    'value': f"{avg_stock:,.0f}",
                    'format': 'number',
                    'color': 'primary'
                }
            ])
        
        # Análisis de productos/servicios
        product_cols = [col for col in df.columns if any(keyword in str(col).lower() 
                       for keyword in ['producto', 'product', 'servicio', 'service', 'item'])]
        
        if product_cols and numeric_cols:
            product_col = product_cols[0]
            value_col = inventory_cols[0] if inventory_cols else numeric_cols[0]
            
            product_analysis = df.groupby(product_col)[value_col].sum().reset_index()
            product_analysis = product_analysis.sort_values(value_col, ascending=False).head(10)
            
            dashboard['charts'].append({
                'type': 'bar',
                'title': f'Top Productos por {value_col}',
                'data': [
                    {'name': str(row[product_col])[:20], 'value': row[value_col]} 
                    for _, row in product_analysis.iterrows()
                ],
                'config': {
                    'xAxis': 'name',
                    'yAxis': 'value',
                    'color': 'hsl(var(--chart-3))'
                }
            })
        
        dashboard['insights'] = self._generate_operational_insights(df, inventory_cols, product_cols)
        return dashboard
    
    def _generate_hr_dashboard(self, df: pd.DataFrame, dashboard_info: Dict, analysis: Dict) -> Dict[str, Any]:
        """Genera dashboard de recursos humanos"""
        dashboard = {
            'type': 'recursos_humanos',
            'title': 'Dashboard de Recursos Humanos',
            'description': 'Análisis de personal, nóminas y departamentos',
            'kpis': [],
            'charts': [],
            'metrics': [],
            'insights': []
        }
        
        # Contar empleados
        total_employees = len(df)
        dashboard['kpis'].append({
            'id': 'total_employees',
            'title': 'Total Empleados',
            'value': str(total_employees),
            'format': 'number',
            'color': 'success'
        })
        
        # Análisis por departamento
        dept_cols = [col for col in df.columns if any(keyword in str(col).lower() 
                    for keyword in ['departamento', 'department', 'area', 'division'])]
        
        if dept_cols:
            dept_col = dept_cols[0]
            dept_distribution = df[dept_col].value_counts().reset_index()
            
            dashboard['charts'].append({
                'type': 'pie',
                'title': 'Distribución por Departamento',
                'data': [
                    {'name': row['index'], 'value': row[dept_col]} 
                    for _, row in dept_distribution.head(8).iterrows()
                ],
                'config': {
                    'colors': ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))']
                }
            })
        
        # Análisis salarial
        salary_cols = [col for col in df.columns if any(keyword in str(col).lower() 
                      for keyword in ['salario', 'salary', 'sueldo', 'wage'])]
        
        if salary_cols:
            salary_col = salary_cols[0]
            numeric_salary = pd.to_numeric(df[salary_col], errors='coerce').dropna()
            
            if not numeric_salary.empty:
                avg_salary = numeric_salary.mean()
                dashboard['kpis'].append({
                    'id': 'avg_salary',
                    'title': 'Salario Promedio',
                    'value': f"${avg_salary:,.0f}",
                    'format': 'currency',
                    'color': 'primary'
                })
        
        dashboard['insights'] = self._generate_hr_insights(df, dept_cols, salary_cols)
        return dashboard
    
    def _generate_customers_dashboard(self, df: pd.DataFrame, dashboard_info: Dict, analysis: Dict) -> Dict[str, Any]:
        """Genera dashboard de clientes"""
        dashboard = {
            'type': 'clientes',
            'title': 'Dashboard de Clientes',
            'description': 'Análisis de base de clientes y segmentación',
            'kpis': [],
            'charts': [],
            'metrics': [],
            'insights': []
        }
        
        total_customers = len(df)
        dashboard['kpis'].append({
            'id': 'total_customers',
            'title': 'Total Clientes',
            'value': str(total_customers),
            'format': 'number',
            'color': 'success'
        })
        
        # Segmentación por empresa/tipo
        company_cols = [col for col in df.columns if any(keyword in str(col).lower() 
                       for keyword in ['empresa', 'company', 'tipo', 'type', 'segmento'])]
        
        if company_cols:
            company_col = company_cols[0]
            company_distribution = df[company_col].value_counts().head(10).reset_index()
            
            dashboard['charts'].append({
                'type': 'bar',
                'title': f'Clientes por {company_col}',
                'data': [
                    {'name': str(row['index'])[:15], 'value': row[company_col]} 
                    for _, row in company_distribution.iterrows()
                ],
                'config': {
                    'xAxis': 'name',
                    'yAxis': 'value',
                    'color': 'hsl(var(--chart-5))'
                }
            })
        
        dashboard['insights'] = self._generate_customer_insights(df, company_cols)
        return dashboard
    
    def _generate_general_dashboard(self, df: pd.DataFrame, dashboard_info: Dict, analysis: Dict) -> Dict[str, Any]:
        """Genera dashboard general"""
        dashboard = {
            'type': 'general',
            'title': 'Dashboard General',
            'description': 'Vista general de todos los datos',
            'kpis': [],
            'charts': [],
            'metrics': [],
            'insights': []
        }
        
        # Métricas básicas
        dashboard['kpis'].extend([
            {
                'id': 'total_records',
                'title': 'Total Registros',
                'value': str(len(df)),
                'format': 'number',
                'color': 'primary'
            },
            {
                'id': 'total_columns',
                'title': 'Total Columnas',
                'value': str(len(df.columns)),
                'format': 'number',
                'color': 'secondary'
            }
        ])
        
        # Análisis de columnas numéricas
        numeric_cols = [col for col in df.columns if pd.api.types.is_numeric_dtype(df[col])]
        
        if numeric_cols:
            for i, col in enumerate(numeric_cols[:3]):  # Top 3 columnas numéricas
                col_sum = df[col].sum()
                dashboard['kpis'].append({
                    'id': f'metric_{i}',
                    'title': str(col).replace('_', ' ').title(),
                    'value': f"{col_sum:,.0f}",
                    'format': 'number',
                    'color': 'info'
                })
        
        dashboard['insights'] = ['Dashboard general creado con métricas básicas']
        return dashboard
    
    def _calculate_trend(self, df: pd.DataFrame, value_col: str, date_cols: List[str]) -> str:
        """Calcula tendencia simple"""
        if not date_cols or len(df) < 2:
            return 'stable'
        
        try:
            date_col = date_cols[0]
            df_sorted = df.sort_values(date_col)
            if len(df_sorted) >= 2:
                first_half = df_sorted[:len(df_sorted)//2][value_col].mean()
                second_half = df_sorted[len(df_sorted)//2:][value_col].mean()
                
                if second_half > first_half * 1.05:
                    return 'up'
                elif second_half < first_half * 0.95:
                    return 'down'
            return 'stable'
        except:
            return 'stable'
    
    def _create_temporal_chart(self, df: pd.DataFrame, date_col: str, value_col: str) -> List[Dict]:
        """Crea datos para gráfico temporal"""
        try:
            df_temp = df.copy()
            df_temp[date_col] = pd.to_datetime(df_temp[date_col], errors='coerce')
            df_temp = df_temp.dropna(subset=[date_col, value_col])
            
            # Agrupar por mes
            df_temp['period'] = df_temp[date_col].dt.to_period('M')
            grouped = df_temp.groupby('period')[value_col].sum().reset_index()
            grouped['period'] = grouped['period'].astype(str)
            
            return [
                {'period': row['period'], 'value': row[value_col]}
                for _, row in grouped.iterrows()
            ]
        except:
            return []
    
    def _generate_revenue_insights(self, df: pd.DataFrame, numeric_cols: List[str], date_cols: List[str]) -> List[str]:
        """Genera insights para dashboard de ingresos"""
        insights = []
        
        if numeric_cols:
            revenue_col = numeric_cols[0]
            max_value = df[revenue_col].max()
            avg_value = df[revenue_col].mean()
            
            if max_value > avg_value * 3:
                insights.append(f"Se detectaron valores atípicos en {revenue_col} - considera revisar outliers")
            
            if len(df) > 100:
                insights.append("Gran volumen de datos de ingresos - análisis temporal recomendado")
        
        if date_cols:
            insights.append("Datos temporales disponibles - habilitando análisis de tendencias")
        
        return insights or ["Dashboard de ingresos generado exitosamente"]
    
    def _generate_cost_insights(self, df: pd.DataFrame, cost_cols: List[str]) -> List[str]:
        """Genera insights para costos"""
        insights = []
        
        if len(cost_cols) > 1:
            insights.append(f"Se identificaron {len(cost_cols)} categorías de costos")
        
        if cost_cols:
            total_costs = sum(df[col].sum() for col in cost_cols)
            insights.append(f"Costos totales analizados: ${total_costs:,.0f}")
        
        return insights or ["Dashboard de costos configurado"]
    
    def _generate_operational_insights(self, df: pd.DataFrame, inventory_cols: List[str], product_cols: List[str]) -> List[str]:
        """Genera insights operacionales"""
        insights = []
        
        if inventory_cols:
            stock_col = inventory_cols[0]
            low_stock = (df[stock_col] < df[stock_col].mean() * 0.5).sum()
            if low_stock > 0:
                insights.append(f"{low_stock} items con stock bajo detectados")
        
        if product_cols:
            product_col = product_cols[0]
            unique_products = df[product_col].nunique()
            insights.append(f"Catálogo de {unique_products} productos únicos")
        
        return insights or ["Dashboard operacional activo"]
    
    def _generate_hr_insights(self, df: pd.DataFrame, dept_cols: List[str], salary_cols: List[str]) -> List[str]:
        """Genera insights de RRHH"""
        insights = []
        
        if dept_cols:
            dept_col = dept_cols[0]
            departments = df[dept_col].nunique()
            insights.append(f"Estructura organizacional: {departments} departamentos")
        
        if salary_cols:
            insights.append("Datos salariales disponibles para análisis de compensación")
        
        return insights or ["Dashboard de RRHH configurado"]
    
    def _generate_customer_insights(self, df: pd.DataFrame, company_cols: List[str]) -> List[str]:
        """Genera insights de clientes"""
        insights = []
        
        total_customers = len(df)
        insights.append(f"Base de datos de {total_customers} clientes")
        
        if company_cols:
            company_col = company_cols[0]
            segments = df[company_col].nunique()
            insights.append(f"Segmentación en {segments} categorías")
        
        return insights

def main():
    parser = argparse.ArgumentParser(description='Generador de dashboards')
    parser.add_argument('--file', required=True, help='Ruta del archivo Excel')
    parser.add_argument('--analysis', required=True, help='Archivo JSON con análisis previo')
    parser.add_argument('--output', help='Archivo de salida JSON')
    
    args = parser.parse_args()
    
    # Leer análisis previo
    with open(args.analysis, 'r', encoding='utf-8') as f:
        analysis_result = json.load(f)
    
    generator = DashboardGenerator()
    result = generator.generate_dashboards(args.file, analysis_result)
    
    json_output = json.dumps(result, indent=2, ensure_ascii=False)
    
    if args.output:
        with open(args.output, 'w', encoding='utf-8') as f:
            f.write(json_output)
    else:
        print(json_output)

if __name__ == '__main__':
    main()