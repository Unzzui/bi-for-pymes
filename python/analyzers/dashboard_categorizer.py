"""
Dashboard Categorizer for DataQuality BI Platform
Intelligent categorization of data for specific dashboard types
"""

import pandas as pd
import numpy as np
from typing import Dict, List, Any, Optional, Tuple, Set
import re
from collections import Counter
from ..utils.logger import get_logger

logger = get_logger(__name__)

class DashboardCategorizer:
    """
    Intelligent categorization system for detecting dashboard types
    Maps data to the 5 main dashboard categories: ingresos, costos, operacional, recursos_humanos, clientes
    """
    
    def __init__(self, config):
        self.config = config
        self.dashboard_categories = config.dashboard_categories
        
        # Enhanced pattern matching with weights
        self.category_weights = {
            'column_name_match': 0.4,
            'data_pattern_match': 0.3,
            'value_analysis': 0.2,
            'context_bonus': 0.1
        }
        
        # Business context indicators
        self.business_contexts = {
            'ingresos': {
                'strong_indicators': ['venta', 'ingreso', 'revenue', 'facturacion', 'cobro'],
                'weak_indicators': ['total', 'monto', 'precio', 'valor'],
                'value_patterns': ['currency', 'positive_numeric'],
                'typical_relationships': ['cliente', 'producto', 'fecha'],
                'exclude_patterns': ['costo', 'gasto', 'expense']
            },
            'costos': {
                'strong_indicators': ['costo', 'gasto', 'expense', 'compra', 'pago'],
                'weak_indicators': ['total', 'monto', 'precio', 'valor'],
                'value_patterns': ['currency', 'positive_numeric'],
                'typical_relationships': ['proveedor', 'categoria', 'fecha'],
                'exclude_patterns': ['venta', 'ingreso', 'revenue']
            },
            'operacional': {
                'strong_indicators': ['inventario', 'stock', 'produccion', 'operacion'],
                'weak_indicators': ['cantidad', 'unidades', 'disponible', 'proceso'],
                'value_patterns': ['count', 'integer', 'percentage'],
                'typical_relationships': ['producto', 'ubicacion', 'estado'],
                'exclude_patterns': ['salario', 'cliente']
            },
            'recursos_humanos': {
                'strong_indicators': ['empleado', 'personal', 'nomina', 'salario', 'hr'],
                'weak_indicators': ['nombre', 'departamento', 'cargo', 'sueldo'],
                'value_patterns': ['currency', 'count', 'categorical'],
                'typical_relationships': ['departamento', 'cargo', 'fecha_ingreso'],
                'exclude_patterns': ['cliente', 'producto']
            },
            'clientes': {
                'strong_indicators': ['cliente', 'customer', 'contacto', 'lead'],
                'weak_indicators': ['nombre', 'email', 'telefono', 'empresa'],
                'value_patterns': ['contact_info', 'categorical', 'count'],
                'typical_relationships': ['region', 'segmento', 'estado'],
                'exclude_patterns': ['empleado', 'personal']
            }
        }
    
    def categorize(self, df: pd.DataFrame, sheet_name: str = None) -> List[str]:
        """
        Categorize data into dashboard types with confidence scoring
        Returns list of categories ordered by confidence (highest first)
        """
        try:
            logger.info(f"Categorizing data for sheet: {sheet_name}")
            
            # Calculate scores for each category
            category_scores = {}
            
            for category in self.dashboard_categories.keys():
                score = self._calculate_category_score(df, sheet_name, category)
                if score > 0:
                    category_scores[category] = score
                    logger.debug(f"Category {category} scored: {score:.3f}")
            
            # Sort by score and return
            sorted_categories = sorted(category_scores.items(), key=lambda x: x[1], reverse=True)
            
            # Filter categories with meaningful scores (>= 0.3)
            meaningful_categories = [cat for cat, score in sorted_categories if score >= 0.3]
            
            if not meaningful_categories:
                # If no strong matches, return the highest scoring or default to 'general'
                if sorted_categories:
                    meaningful_categories = [sorted_categories[0][0]]
                else:
                    meaningful_categories = ['general']
            
            logger.info(f"Categorization result for {sheet_name}: {meaningful_categories}")
            return meaningful_categories
            
        except Exception as e:
            logger.error(f"Error categorizing data for {sheet_name}: {e}")
            return ['general']
    
    def _calculate_category_score(self, df: pd.DataFrame, sheet_name: str, category: str) -> float:
        """Calculate confidence score for a specific category"""
        try:
            total_score = 0.0
            
            # 1. Column name analysis (40% weight)
            column_score = self._analyze_column_names(df, category)
            total_score += column_score * self.category_weights['column_name_match']
            
            # 2. Data pattern analysis (30% weight)
            pattern_score = self._analyze_data_patterns(df, category)
            total_score += pattern_score * self.category_weights['data_pattern_match']
            
            # 3. Value analysis (20% weight)
            value_score = self._analyze_values(df, category)
            total_score += value_score * self.category_weights['value_analysis']
            
            # 4. Context bonus (10% weight)
            context_score = self._analyze_context(df, sheet_name, category)
            total_score += context_score * self.category_weights['context_bonus']
            
            # Apply exclusion penalties
            exclusion_penalty = self._calculate_exclusion_penalty(df, category)
            total_score = max(0, total_score - exclusion_penalty)
            
            return min(1.0, total_score)
            
        except Exception as e:
            logger.error(f"Error calculating score for category {category}: {e}")
            return 0.0
    
    def _analyze_column_names(self, df: pd.DataFrame, category: str) -> float:
        """Analyze column names for category indicators"""
        try:
            config = self.dashboard_categories[category]
            column_names_text = ' '.join([str(col).lower() for col in df.columns])
            
            # Score based on keywords
            keyword_score = 0.0
            keywords_found = 0
            
            for keyword in config['keywords']:
                if keyword in column_names_text:
                    keyword_score += 1.0
                    keywords_found += 1
            
            # Score based on patterns
            pattern_score = 0.0
            patterns_found = 0
            
            for pattern in config['patterns']:
                if any(pattern in str(col).lower() for col in df.columns):
                    pattern_score += 1.0
                    patterns_found += 1
            
            # Score based on numeric indicators (specific column patterns)
            numeric_indicator_score = 0.0
            if 'numeric_indicators' in config:
                for indicator in config['numeric_indicators']:
                    matching_cols = [col for col in df.columns 
                                   if indicator in str(col).lower() and pd.api.types.is_numeric_dtype(df[col])]
                    if matching_cols:
                        numeric_indicator_score += len(matching_cols) * 0.5
            
            # Combine scores with different weights
            total_keyword_weight = len(config['keywords'])
            total_pattern_weight = len(config['patterns'])
            
            final_score = 0.0
            if total_keyword_weight > 0:
                final_score += (keyword_score / total_keyword_weight) * 0.6
            if total_pattern_weight > 0:
                final_score += (pattern_score / total_pattern_weight) * 0.3
            
            final_score += min(0.1, numeric_indicator_score / len(df.columns))
            
            return min(1.0, final_score)
            
        except Exception as e:
            logger.error(f"Error analyzing column names for {category}: {e}")
            return 0.0
    
    def _analyze_data_patterns(self, df: pd.DataFrame, category: str) -> float:
        """Analyze data patterns specific to category"""
        try:
            if category not in self.business_contexts:
                return 0.0
            
            context = self.business_contexts[category]
            score = 0.0
            
            # Check for expected value patterns
            expected_patterns = context.get('value_patterns', [])
            pattern_matches = 0
            
            for col in df.columns:
                col_data = df[col].dropna()
                if len(col_data) == 0:
                    continue
                
                # Check numeric patterns
                if 'currency' in expected_patterns and self._looks_like_currency(col_data, str(col)):
                    pattern_matches += 1
                elif 'positive_numeric' in expected_patterns and self._is_positive_numeric(col_data):
                    pattern_matches += 1
                elif 'count' in expected_patterns and self._looks_like_count(col_data):
                    pattern_matches += 1
                elif 'percentage' in expected_patterns and self._looks_like_percentage(col_data):
                    pattern_matches += 1
                elif 'contact_info' in expected_patterns and self._looks_like_contact(col_data, str(col)):
                    pattern_matches += 1
                elif 'categorical' in expected_patterns and self._is_categorical_data(col_data):
                    pattern_matches += 1
            
            if len(df.columns) > 0:
                score = pattern_matches / len(df.columns)
            
            return min(1.0, score)
            
        except Exception as e:
            logger.error(f"Error analyzing data patterns for {category}: {e}")
            return 0.0
    
    def _analyze_values(self, df: pd.DataFrame, category: str) -> float:
        """Analyze actual values for category-specific characteristics"""
        try:
            if category not in self.business_contexts:
                return 0.0
            
            context = self.business_contexts[category]
            score = 0.0
            value_checks = 0
            
            # Look for typical relationships (columns that should appear together)
            typical_relationships = context.get('typical_relationships', [])
            relationship_score = 0.0
            
            if typical_relationships:
                columns_text = ' '.join([str(col).lower() for col in df.columns])
                relationships_found = sum(1 for rel in typical_relationships if rel in columns_text)
                relationship_score = relationships_found / len(typical_relationships)
            
            score += relationship_score * 0.5
            
            # Category-specific value analysis
            if category == 'ingresos':
                score += self._analyze_revenue_values(df) * 0.5
            elif category == 'costos':
                score += self._analyze_cost_values(df) * 0.5
            elif category == 'operacional':
                score += self._analyze_operational_values(df) * 0.5
            elif category == 'recursos_humanos':
                score += self._analyze_hr_values(df) * 0.5
            elif category == 'clientes':
                score += self._analyze_customer_values(df) * 0.5
            
            return min(1.0, score)
            
        except Exception as e:
            logger.error(f"Error analyzing values for {category}: {e}")
            return 0.0
    
    def _analyze_context(self, df: pd.DataFrame, sheet_name: str, category: str) -> float:
        """Analyze contextual indicators (sheet name, data structure)"""
        try:
            score = 0.0
            
            if sheet_name:
                sheet_lower = sheet_name.lower()
                config = self.dashboard_categories[category]
                
                # Sheet name keywords
                keyword_matches = sum(1 for keyword in config['keywords'] if keyword in sheet_lower)
                if config['keywords']:
                    score += (keyword_matches / len(config['keywords'])) * 0.7
                
                # Direct category match in sheet name
                if category in sheet_lower:
                    score += 0.3
            
            return min(1.0, score)
            
        except Exception as e:
            logger.error(f"Error analyzing context for {category}: {e}")
            return 0.0
    
    def _calculate_exclusion_penalty(self, df: pd.DataFrame, category: str) -> float:
        """Calculate penalty for exclusion patterns"""
        try:
            if category not in self.business_contexts:
                return 0.0
            
            context = self.business_contexts[category]
            exclude_patterns = context.get('exclude_patterns', [])
            
            if not exclude_patterns:
                return 0.0
            
            columns_text = ' '.join([str(col).lower() for col in df.columns])
            exclusions_found = sum(1 for pattern in exclude_patterns if pattern in columns_text)
            
            # Heavy penalty for exclusion patterns
            penalty = (exclusions_found / len(exclude_patterns)) * 0.5
            
            return penalty
            
        except Exception as e:
            logger.error(f"Error calculating exclusion penalty for {category}: {e}")
            return 0.0
    
    # Data type detection helpers
    def _looks_like_currency(self, series: pd.Series, col_name: str) -> bool:
        """Check if data looks like currency"""
        col_lower = col_name.lower()
        
        # Column name indicators
        currency_keywords = ['precio', 'monto', 'total', 'costo', 'ingreso', 'venta', 'price', 'amount', 'cost', 'revenue']
        if any(keyword in col_lower for keyword in currency_keywords):
            return True
        
        # Value patterns
        if pd.api.types.is_numeric_dtype(series):
            # Check for typical currency ranges and decimal places
            non_null = series.dropna()
            if len(non_null) == 0:
                return False
            
            # Most values should be positive
            if (non_null > 0).mean() > 0.8:
                # Check for typical decimal patterns (0 or 2 decimal places)
                decimal_check = non_null.apply(lambda x: len(str(float(x)).split('.')[1]) if '.' in str(float(x)) else 0)
                if decimal_check.mode().iloc[0] in [0, 2]:
                    return True
        
        return False
    
    def _is_positive_numeric(self, series: pd.Series) -> bool:
        """Check if data is positive numeric"""
        if not pd.api.types.is_numeric_dtype(series):
            return False
        
        non_null = series.dropna()
        if len(non_null) == 0:
            return False
        
        return (non_null >= 0).mean() > 0.9
    
    def _looks_like_count(self, series: pd.Series) -> bool:
        """Check if data looks like counts/quantities"""
        if not pd.api.types.is_numeric_dtype(series):
            return False
        
        non_null = series.dropna()
        if len(non_null) == 0:
            return False
        
        # Should be non-negative integers
        if (non_null >= 0).all() and (non_null == non_null.astype(int)).all():
            return True
        
        return False
    
    def _looks_like_percentage(self, series: pd.Series) -> bool:
        """Check if data looks like percentages"""
        if pd.api.types.is_numeric_dtype(series):
            non_null = series.dropna()
            if len(non_null) == 0:
                return False
            
            # Values between 0 and 1 (decimal percentages)
            if (non_null >= 0).all() and (non_null <= 1).all():
                return True
            
            # Values between 0 and 100 (whole percentages)
            if (non_null >= 0).all() and (non_null <= 100).all() and non_null.max() > 10:
                return True
        
        # Text percentages
        str_series = series.astype(str)
        percent_pattern = r'\d+\.?\d*%'
        matches = sum(1 for val in str_series.head(20) if re.search(percent_pattern, val))
        return matches / min(20, len(str_series)) > 0.5
    
    def _looks_like_contact(self, series: pd.Series, col_name: str) -> bool:
        """Check if data looks like contact information"""
        col_lower = col_name.lower()
        contact_keywords = ['email', 'telefono', 'phone', 'direccion', 'address']
        
        if any(keyword in col_lower for keyword in contact_keywords):
            return True
        
        # Check for email patterns
        str_series = series.astype(str)
        email_pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
        email_matches = sum(1 for val in str_series.head(20) if re.match(email_pattern, val))
        
        if email_matches / min(20, len(str_series)) > 0.7:
            return True
        
        # Check for phone patterns
        phone_pattern = r'^\+?\d{1,4}[-.\s]?\(?\d{1,4}\)?[-.\s]?\d{1,4}[-.\s]?\d{1,9}$'
        phone_matches = sum(1 for val in str_series.head(20) if re.match(phone_pattern, val))
        
        return phone_matches / min(20, len(str_series)) > 0.7
    
    def _is_categorical_data(self, series: pd.Series) -> bool:
        """Check if data is categorical"""
        # Low cardinality relative to data size
        unique_ratio = series.nunique() / len(series)
        return unique_ratio < 0.3 and series.nunique() < 50
    
    # Category-specific value analyzers
    def _analyze_revenue_values(self, df: pd.DataFrame) -> float:
        """Analyze values for revenue/sales characteristics"""
        score = 0.0
        checks = 0
        
        # Look for positive monetary values
        for col in df.columns:
            if pd.api.types.is_numeric_dtype(df[col]):
                col_data = df[col].dropna()
                if len(col_data) > 0:
                    checks += 1
                    
                    # Should be mostly positive
                    if (col_data > 0).mean() > 0.8:
                        score += 0.5
                    
                    # Look for realistic revenue ranges
                    if col_data.max() > col_data.min() * 2:  # Some variance expected
                        score += 0.3
                    
                    # Currency-like patterns
                    if self._looks_like_currency(col_data, str(col)):
                        score += 0.2
        
        return score / max(1, checks)
    
    def _analyze_cost_values(self, df: pd.DataFrame) -> float:
        """Analyze values for cost characteristics"""
        score = 0.0
        checks = 0
        
        # Similar to revenue but with different patterns
        for col in df.columns:
            if pd.api.types.is_numeric_dtype(df[col]):
                col_data = df[col].dropna()
                if len(col_data) > 0:
                    checks += 1
                    
                    # Should be mostly positive
                    if (col_data > 0).mean() > 0.8:
                        score += 0.5
                    
                    # Look for cost-like column names
                    col_lower = str(col).lower()
                    cost_keywords = ['costo', 'gasto', 'pago', 'compra', 'expense', 'cost']
                    if any(keyword in col_lower for keyword in cost_keywords):
                        score += 0.5
        
        return score / max(1, checks)
    
    def _analyze_operational_values(self, df: pd.DataFrame) -> float:
        """Analyze values for operational characteristics"""
        score = 0.0
        checks = 0
        
        # Look for quantities, counts, percentages
        for col in df.columns:
            col_data = df[col].dropna()
            col_lower = str(col).lower()
            
            if len(col_data) > 0:
                checks += 1
                
                # Quantity indicators
                qty_keywords = ['cantidad', 'stock', 'inventario', 'unidades', 'qty', 'quantity']
                if any(keyword in col_lower for keyword in qty_keywords):
                    score += 0.4
                
                # Integer counts
                if pd.api.types.is_numeric_dtype(df[col]) and self._looks_like_count(col_data):
                    score += 0.3
                
                # Status/category fields
                if self._is_categorical_data(col_data):
                    status_keywords = ['estado', 'status', 'tipo', 'categoria']
                    if any(keyword in col_lower for keyword in status_keywords):
                        score += 0.3
        
        return score / max(1, checks)
    
    def _analyze_hr_values(self, df: pd.DataFrame) -> float:
        """Analyze values for HR characteristics"""
        score = 0.0
        checks = 0
        
        # Look for people-related data
        for col in df.columns:
            col_data = df[col].dropna()
            col_lower = str(col).lower()
            
            if len(col_data) > 0:
                checks += 1
                
                # Name fields
                name_keywords = ['nombre', 'name', 'apellido', 'first', 'last']
                if any(keyword in col_lower for keyword in name_keywords):
                    score += 0.4
                
                # Salary fields
                salary_keywords = ['salario', 'sueldo', 'salary', 'wage']
                if any(keyword in col_lower for keyword in salary_keywords):
                    if pd.api.types.is_numeric_dtype(df[col]) and self._looks_like_currency(col_data, str(col)):
                        score += 0.5
                
                # Department/position fields
                dept_keywords = ['departamento', 'cargo', 'position', 'department', 'role']
                if any(keyword in col_lower for keyword in dept_keywords):
                    if self._is_categorical_data(col_data):
                        score += 0.3
        
        return score / max(1, checks)
    
    def _analyze_customer_values(self, df: pd.DataFrame) -> float:
        """Analyze values for customer characteristics"""
        score = 0.0
        checks = 0
        
        # Look for customer-related data
        for col in df.columns:
            col_data = df[col].dropna()
            col_lower = str(col).lower()
            
            if len(col_data) > 0:
                checks += 1
                
                # Contact information
                if self._looks_like_contact(col_data, str(col)):
                    score += 0.5
                
                # Customer identifiers
                customer_keywords = ['cliente', 'customer', 'contact', 'lead']
                if any(keyword in col_lower for keyword in customer_keywords):
                    score += 0.3
                
                # Geographic fields
                geo_keywords = ['ciudad', 'region', 'pais', 'city', 'country', 'state']
                if any(keyword in col_lower for keyword in geo_keywords):
                    if self._is_categorical_data(col_data):
                        score += 0.2
        
        return score / max(1, checks)
    
    def get_category_explanation(self, df: pd.DataFrame, sheet_name: str, category: str) -> Dict[str, Any]:
        """Get detailed explanation of why a category was assigned"""
        try:
            explanation = {
                'category': category,
                'confidence_score': self._calculate_category_score(df, sheet_name, category),
                'reasons': [],
                'evidence': {
                    'matching_columns': [],
                    'data_patterns': [],
                    'value_indicators': []
                }
            }
            
            # Column analysis
            config = self.dashboard_categories[category]
            columns_text = ' '.join([str(col).lower() for col in df.columns])
            
            for keyword in config['keywords']:
                if keyword in columns_text:
                    explanation['evidence']['matching_columns'].append(f"Keyword '{keyword}' found in columns")
            
            # Pattern analysis
            for pattern in config['patterns']:
                matching_cols = [col for col in df.columns if pattern in str(col).lower()]
                if matching_cols:
                    explanation['evidence']['data_patterns'].append(f"Pattern '{pattern}' found in: {matching_cols}")
            
            # Generate summary reasons
            if explanation['evidence']['matching_columns']:
                explanation['reasons'].append("Column names match category keywords")
            
            if explanation['evidence']['data_patterns']:
                explanation['reasons'].append("Data patterns consistent with category")
            
            if explanation['confidence_score'] > 0.7:
                explanation['reasons'].append("High confidence match")
            elif explanation['confidence_score'] > 0.4:
                explanation['reasons'].append("Moderate confidence match")
            else:
                explanation['reasons'].append("Low confidence match")
            
            return explanation
            
        except Exception as e:
            logger.error(f"Error generating category explanation: {e}")
            return {
                'category': category,
                'confidence_score': 0.0,
                'reasons': ['Analysis error occurred'],
                'error': str(e)
            }