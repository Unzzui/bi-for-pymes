"""Chart Generator for DataQuality BI Platform"""

import pandas as pd
import numpy as np
from typing import List, Dict, Any
from ..utils.logger import get_logger

logger = get_logger(__name__)

class ChartGenerator:
    def __init__(self, config):
        self.config = config
    
    def generate_charts(self, df: pd.DataFrame, category: str) -> List[Dict[str, Any]]:
        """Generate chart data based on category"""
        try:
            charts = []
            
            # Time series charts if date columns exist
            date_cols = [col for col in df.columns if pd.api.types.is_datetime64_any_dtype(df[col])]
            numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
            
            if date_cols and numeric_cols:
                charts.extend(self._generate_time_series_charts(df, date_cols[0], numeric_cols[0]))
            
            # Category-based charts
            categorical_cols = self._identify_categorical_columns(df)
            if categorical_cols and numeric_cols:
                charts.extend(self._generate_category_charts(df, categorical_cols[0], numeric_cols[0]))
            
            # Distribution charts for numeric data
            if numeric_cols:
                charts.extend(self._generate_distribution_charts(df, numeric_cols))
            
            return charts[:5]  # Limit to 5 charts per dataset
            
        except Exception as e:
            logger.error(f"Error generating charts for category {category}: {e}")
            return []
    
    def _generate_time_series_charts(self, df: pd.DataFrame, date_col: str, value_col: str) -> List[Dict[str, Any]]:
        """Generate time series charts"""
        try:
            # Group by month
            df_temp = df.copy()
            df_temp[date_col] = pd.to_datetime(df_temp[date_col])
            df_temp = df_temp.dropna(subset=[date_col, value_col])
            
            monthly_data = df_temp.groupby(df_temp[date_col].dt.to_period('M'))[value_col].sum().reset_index()
            monthly_data[date_col] = monthly_data[date_col].astype(str)
            
            chart_data = []
            for _, row in monthly_data.iterrows():
                chart_data.append({
                    'period': row[date_col],
                    'value': float(row[value_col])
                })
            
            return [{
                'type': 'line',
                'name': f'Evolución de {value_col}',
                'category': 'temporal',
                'data': chart_data,
                'config': {
                    'xAxis': 'period',
                    'yAxis': 'value',
                    'color': 'hsl(var(--chart-1))'
                }
            }]
            
        except Exception as e:
            logger.error(f"Error generating time series chart: {e}")
            return []
    
    def _generate_category_charts(self, df: pd.DataFrame, cat_col: str, value_col: str) -> List[Dict[str, Any]]:
        """Generate category-based charts"""
        try:
            # Group by category
            category_data = df.groupby(cat_col)[value_col].sum().reset_index()
            category_data = category_data.sort_values(value_col, ascending=False).head(10)
            
            chart_data = []
            for _, row in category_data.iterrows():
                chart_data.append({
                    'name': str(row[cat_col]),
                    'value': float(row[value_col])
                })
            
            return [{
                'type': 'bar',
                'name': f'{value_col} por {cat_col}',
                'category': 'categorical',
                'data': chart_data,
                'config': {
                    'xAxis': 'name',
                    'yAxis': 'value',
                    'color': 'hsl(var(--chart-2))'
                }
            }]
            
        except Exception as e:
            logger.error(f"Error generating category chart: {e}")
            return []
    
    def _generate_distribution_charts(self, df: pd.DataFrame, numeric_cols: List[str]) -> List[Dict[str, Any]]:
        """Generate distribution charts for numeric columns"""
        try:
            charts = []
            
            for col in numeric_cols[:2]:  # Limit to first 2 numeric columns
                data = df[col].dropna()
                if len(data) < 5:
                    continue
                
                # Create histogram data
                hist_data, bin_edges = np.histogram(data, bins=10)
                
                chart_data = []
                for i in range(len(hist_data)):
                    chart_data.append({
                        'range': f"{bin_edges[i]:.2f}-{bin_edges[i+1]:.2f}",
                        'count': int(hist_data[i])
                    })
                
                charts.append({
                    'type': 'bar',
                    'name': f'Distribución de {col}',
                    'category': 'distribution',
                    'data': chart_data,
                    'config': {
                        'xAxis': 'range',
                        'yAxis': 'count',
                        'color': 'hsl(var(--chart-3))'
                    }
                })
            
            return charts
            
        except Exception as e:
            logger.error(f"Error generating distribution charts: {e}")
            return []
    
    def _identify_categorical_columns(self, df: pd.DataFrame) -> List[str]:
        """Identify categorical columns"""
        categorical_cols = []
        
        for col in df.columns:
            if df[col].dtype == 'object':
                unique_ratio = df[col].nunique() / len(df)
                if unique_ratio < 0.3 and df[col].nunique() < 20:
                    categorical_cols.append(col)
        
        return categorical_cols