"""KPI Calculator for DataQuality BI Platform"""

import pandas as pd
import numpy as np
from typing import List, Dict, Any
from ..utils.logger import get_logger

logger = get_logger(__name__)

class KPICalculator:
    def __init__(self, config):
        self.config = config
    
    def calculate_kpis(self, df: pd.DataFrame, category: str) -> List[Dict[str, Any]]:
        """Calculate KPIs based on category"""
        try:
            kpis = []
            
            if category == 'ingresos':
                kpis.extend(self._calculate_revenue_kpis(df))
            elif category == 'costos':
                kpis.extend(self._calculate_cost_kpis(df))
            elif category == 'operacional':
                kpis.extend(self._calculate_operational_kpis(df))
            elif category == 'recursos_humanos':
                kpis.extend(self._calculate_hr_kpis(df))
            elif category == 'clientes':
                kpis.extend(self._calculate_customer_kpis(df))
            else:
                kpis.extend(self._calculate_general_kpis(df))
            
            return kpis
            
        except Exception as e:
            logger.error(f"Error calculating KPIs for category {category}: {e}")
            return []
    
    def _calculate_revenue_kpis(self, df: pd.DataFrame) -> List[Dict[str, Any]]:
        """Calculate revenue-specific KPIs"""
        kpis = []
        numeric_cols = df.select_dtypes(include=[np.number]).columns
        
        # Find likely revenue columns
        revenue_cols = [col for col in numeric_cols 
                       if any(keyword in col.lower() 
                             for keyword in ['ingreso', 'venta', 'revenue', 'total', 'monto'])]
        
        if revenue_cols:
            main_col = revenue_cols[0]
            data = df[main_col].dropna()
            
            if len(data) > 0:
                kpis.extend([
                    {
                        'name': 'Total de Ingresos',
                        'type': 'sum',
                        'category': 'ingresos',
                        'value': float(data.sum()),
                        'formatted_value': f"${data.sum():,.2f}",
                        'formula': {'operation': 'sum', 'column': main_col}
                    },
                    {
                        'name': 'Ingreso Promedio',
                        'type': 'avg',
                        'category': 'ingresos',
                        'value': float(data.mean()),
                        'formatted_value': f"${data.mean():,.2f}",
                        'formula': {'operation': 'avg', 'column': main_col}
                    }
                ])
        
        return kpis
    
    def _calculate_cost_kpis(self, df: pd.DataFrame) -> List[Dict[str, Any]]:
        """Calculate cost-specific KPIs"""
        kpis = []
        numeric_cols = df.select_dtypes(include=[np.number]).columns
        
        cost_cols = [col for col in numeric_cols 
                    if any(keyword in col.lower() 
                          for keyword in ['costo', 'gasto', 'cost', 'expense'])]
        
        if cost_cols:
            main_col = cost_cols[0]
            data = df[main_col].dropna()
            
            if len(data) > 0:
                kpis.append({
                    'name': 'Total de Costos',
                    'type': 'sum',
                    'category': 'costos',
                    'value': float(data.sum()),
                    'formatted_value': f"${data.sum():,.2f}",
                    'formula': {'operation': 'sum', 'column': main_col}
                })
        
        return kpis
    
    def _calculate_operational_kpis(self, df: pd.DataFrame) -> List[Dict[str, Any]]:
        """Calculate operational KPIs"""
        kpis = []
        numeric_cols = df.select_dtypes(include=[np.number]).columns
        
        quantity_cols = [col for col in numeric_cols 
                        if any(keyword in col.lower() 
                              for keyword in ['cantidad', 'stock', 'inventario', 'qty'])]
        
        if quantity_cols:
            main_col = quantity_cols[0]
            data = df[main_col].dropna()
            
            if len(data) > 0:
                kpis.append({
                    'name': 'Inventario Total',
                    'type': 'sum',
                    'category': 'operacional',
                    'value': float(data.sum()),
                    'formatted_value': f"{data.sum():,.0f} unidades",
                    'formula': {'operation': 'sum', 'column': main_col}
                })
        
        return kpis
    
    def _calculate_hr_kpis(self, df: pd.DataFrame) -> List[Dict[str, Any]]:
        """Calculate HR KPIs"""
        kpis = []
        
        # Employee count
        employee_count = len(df)
        kpis.append({
            'name': 'Total Empleados',
            'type': 'count',
            'category': 'recursos_humanos',
            'value': employee_count,
            'formatted_value': str(employee_count),
            'formula': {'operation': 'count', 'column': '*'}
        })
        
        # Salary analysis if available
        numeric_cols = df.select_dtypes(include=[np.number]).columns
        salary_cols = [col for col in numeric_cols 
                      if any(keyword in col.lower() 
                            for keyword in ['salario', 'salary', 'sueldo'])]
        
        if salary_cols:
            salary_data = df[salary_cols[0]].dropna()
            if len(salary_data) > 0:
                kpis.append({
                    'name': 'Salario Promedio',
                    'type': 'avg',
                    'category': 'recursos_humanos',
                    'value': float(salary_data.mean()),
                    'formatted_value': f"${salary_data.mean():,.2f}",
                    'formula': {'operation': 'avg', 'column': salary_cols[0]}
                })
        
        return kpis
    
    def _calculate_customer_kpis(self, df: pd.DataFrame) -> List[Dict[str, Any]]:
        """Calculate customer KPIs"""
        kpis = []
        
        customer_count = len(df)
        kpis.append({
            'name': 'Total Clientes',
            'type': 'count',
            'category': 'clientes',
            'value': customer_count,
            'formatted_value': str(customer_count),
            'formula': {'operation': 'count', 'column': '*'}
        })
        
        return kpis
    
    def _calculate_general_kpis(self, df: pd.DataFrame) -> List[Dict[str, Any]]:
        """Calculate general KPIs"""
        kpis = []
        
        # Basic count
        row_count = len(df)
        kpis.append({
            'name': 'Total de Registros',
            'type': 'count',
            'category': 'general',
            'value': row_count,
            'formatted_value': str(row_count),
            'formula': {'operation': 'count', 'column': '*'}
        })
        
        return kpis