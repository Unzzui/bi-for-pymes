"""
Structure Analyzer for DataQuality BI Platform
Analyzes Excel/CSV data structure, patterns, and metadata
"""

import pandas as pd
import numpy as np
from typing import Dict, List, Any, Optional, Tuple
import re
from datetime import datetime
from ..utils.logger import get_logger

logger = get_logger(__name__)

class StructureAnalyzer:
    """
    Intelligent analyzer for data structure and metadata extraction
    """
    
    def __init__(self, config):
        self.config = config
        
        # Common patterns for different data types
        self.date_patterns = [
            r'\d{4}-\d{2}-\d{2}',  # YYYY-MM-DD
            r'\d{2}/\d{2}/\d{4}',  # MM/DD/YYYY
            r'\d{2}-\d{2}-\d{4}',  # MM-DD-YYYY
            r'\d{1,2}/\d{1,2}/\d{4}',  # M/D/YYYY
        ]
        
        self.currency_patterns = [
            r'\$[\d,]+\.?\d*',  # $1,234.56
            r'[\d,]+\.?\d*\s*\$',  # 1,234.56 $
            r'USD\s*[\d,]+\.?\d*',  # USD 1,234.56
        ]
        
        self.percentage_patterns = [
            r'\d+\.?\d*%',  # 25.5%
            r'\d+\.?\d*\s*percent',  # 25.5 percent
        ]
        
        self.email_pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
        self.phone_patterns = [
            r'^\+?\d{1,4}[-.\s]?\(?\d{1,4}\)?[-.\s]?\d{1,4}[-.\s]?\d{1,9}$',
            r'^\d{3}-\d{3}-\d{4}$',  # 123-456-7890
            r'^\(\d{3}\)\s?\d{3}-\d{4}$',  # (123) 456-7890
        ]
    
    def analyze(self, df: pd.DataFrame, sheet_name: str = None) -> Dict[str, Any]:
        """
        Perform comprehensive structure analysis of the dataframe
        """
        try:
            logger.info(f"Analyzing structure for sheet: {sheet_name}")
            
            analysis_result = {
                'sheet_name': sheet_name,
                'basic_info': self._analyze_basic_info(df),
                'columns_info': self._analyze_columns(df),
                'data_patterns': self._analyze_data_patterns(df),
                'completeness_analysis': self._analyze_completeness(df),
                'data_distribution': self._analyze_data_distribution(df),
                'potential_keys': self._identify_potential_keys(df),
                'relationships': self._analyze_relationships(df),
                'data_quality_flags': self._identify_quality_flags(df),
                'summary_stats': self._generate_summary_stats(df)
            }
            
            # Aggregate flags for easy access
            analysis_result['has_numeric_data'] = len([c for c, info in analysis_result['columns_info'].items() 
                                                      if info['inferred_type'] in ['numeric', 'currency', 'percentage']]) > 0
            analysis_result['has_date_data'] = len([c for c, info in analysis_result['columns_info'].items() 
                                                   if info['inferred_type'] == 'date']) > 0
            analysis_result['has_categorical_data'] = len([c for c, info in analysis_result['columns_info'].items() 
                                                          if info['inferred_type'] == 'categorical']) > 0
            analysis_result['completeness_percentage'] = analysis_result['completeness_analysis']['overall_completeness']
            
            logger.info(f"Structure analysis completed for {sheet_name}: "
                       f"{len(df)} rows, {len(df.columns)} columns, "
                       f"{analysis_result['completeness_percentage']:.1f}% complete")
            
            return analysis_result
            
        except Exception as e:
            logger.error(f"Error analyzing structure for {sheet_name}: {e}")
            return self._get_fallback_analysis(df, sheet_name)
    
    def _analyze_basic_info(self, df: pd.DataFrame) -> Dict[str, Any]:
        """Analyze basic dataframe information"""
        return {
            'row_count': len(df),
            'column_count': len(df.columns),
            'total_cells': len(df) * len(df.columns),
            'memory_usage_mb': df.memory_usage(deep=True).sum() / (1024 * 1024),
            'has_duplicates': df.duplicated().any(),
            'duplicate_count': df.duplicated().sum(),
            'column_names': list(df.columns),
            'dtypes_summary': df.dtypes.value_counts().to_dict()
        }
    
    def _analyze_columns(self, df: pd.DataFrame) -> Dict[str, Dict]:
        """Detailed analysis of each column"""
        columns_info = {}
        
        for col in df.columns:
            col_series = df[col]
            col_info = {
                'name': str(col),
                'pandas_type': str(col_series.dtype),
                'null_count': int(col_series.isnull().sum()),
                'null_percentage': float((col_series.isnull().sum() / len(df)) * 100),
                'unique_values': int(col_series.nunique()),
                'unique_percentage': float((col_series.nunique() / len(df)) * 100),
                'inferred_type': self._infer_column_type(col_series),
                'sample_values': self._get_sample_values(col_series),
                'patterns_detected': self._detect_column_patterns(col_series),
                'data_quality_score': self._calculate_column_quality_score(col_series)
            }
            
            # Add type-specific statistics
            if pd.api.types.is_numeric_dtype(col_series):
                col_info.update(self._analyze_numeric_column(col_series))
            elif pd.api.types.is_datetime64_any_dtype(col_series):
                col_info.update(self._analyze_date_column(col_series))
            else:
                col_info.update(self._analyze_text_column(col_series))
            
            columns_info[str(col)] = col_info
        
        return columns_info
    
    def _infer_column_type(self, series: pd.Series) -> str:
        """Intelligently infer the semantic type of a column"""
        # Skip if all null
        if series.isnull().all():
            return 'null'
        
        # Get non-null values
        non_null_series = series.dropna()
        
        # Check if already numeric
        if pd.api.types.is_numeric_dtype(series):
            # Check for percentage patterns
            if self._is_percentage_column(non_null_series):
                return 'percentage'
            # Check for currency patterns
            elif self._is_currency_column(non_null_series):
                return 'currency'
            else:
                return 'numeric'
        
        # Check if datetime
        if pd.api.types.is_datetime64_any_dtype(series):
            return 'date'
        
        # Convert to string for pattern analysis
        str_series = non_null_series.astype(str)
        
        # Check for date patterns
        if self._is_date_column(str_series):
            return 'date'
        
        # Check for email patterns
        if self._is_email_column(str_series):
            return 'email'
        
        # Check for phone patterns
        if self._is_phone_column(str_series):
            return 'phone'
        
        # Check for currency patterns in text
        if self._is_currency_column(str_series):
            return 'currency'
        
        # Check for percentage patterns in text
        if self._is_percentage_column(str_series):
            return 'percentage'
        
        # Check if categorical (limited unique values)
        unique_ratio = series.nunique() / len(series)
        if unique_ratio < 0.5 and series.nunique() < 50:
            return 'categorical'
        
        # Check if it's an ID column
        if self._is_id_column(series, str_series):
            return 'identifier'
        
        # Default to text
        return 'text'
    
    def _is_percentage_column(self, series: pd.Series) -> bool:
        """Check if column contains percentage data"""
        str_series = series.astype(str)
        pattern_matches = sum(1 for val in str_series if any(re.search(pattern, val) for pattern in self.percentage_patterns))
        return pattern_matches / len(str_series) > 0.7
    
    def _is_currency_column(self, series: pd.Series) -> bool:
        """Check if column contains currency data"""
        str_series = series.astype(str)
        pattern_matches = sum(1 for val in str_series if any(re.search(pattern, val) for pattern in self.currency_patterns))
        return pattern_matches / len(str_series) > 0.7
    
    def _is_date_column(self, str_series: pd.Series) -> bool:
        """Check if column contains date data"""
        pattern_matches = sum(1 for val in str_series if any(re.search(pattern, val) for pattern in self.date_patterns))
        return pattern_matches / len(str_series) > 0.7
    
    def _is_email_column(self, str_series: pd.Series) -> bool:
        """Check if column contains email data"""
        pattern_matches = sum(1 for val in str_series if re.match(self.email_pattern, val))
        return pattern_matches / len(str_series) > 0.8
    
    def _is_phone_column(self, str_series: pd.Series) -> bool:
        """Check if column contains phone data"""
        pattern_matches = sum(1 for val in str_series if any(re.match(pattern, val) for pattern in self.phone_patterns))
        return pattern_matches / len(str_series) > 0.7
    
    def _is_id_column(self, series: pd.Series, str_series: pd.Series) -> bool:
        """Check if column is an identifier"""
        # Check for ID-like column names
        col_name = str(series.name).lower()
        id_keywords = ['id', 'key', 'identifier', 'code', 'uuid', 'guid']
        
        if any(keyword in col_name for keyword in id_keywords):
            return True
        
        # Check if values are unique and follow ID patterns
        if series.nunique() == len(series):  # All unique
            # Check for common ID patterns
            id_patterns = [
                r'^[A-Z]{2,}\d+$',  # ABC123
                r'^\d+$',  # 123456
                r'^[a-f0-9-]{8,}$',  # UUID-like
            ]
            
            pattern_matches = sum(1 for val in str_series if any(re.match(pattern, val) for pattern in id_patterns))
            return pattern_matches / len(str_series) > 0.8
        
        return False
    
    def _detect_column_patterns(self, series: pd.Series) -> List[str]:
        """Detect patterns in column data"""
        patterns = []
        
        if series.isnull().all():
            patterns.append('all_null')
            return patterns
        
        non_null_series = series.dropna()
        str_series = non_null_series.astype(str)
        
        # Check various patterns
        if self._is_date_column(str_series):
            patterns.append('date_format')
        
        if self._is_email_column(str_series):
            patterns.append('email_format')
        
        if self._is_phone_column(str_series):
            patterns.append('phone_format')
        
        if self._is_currency_column(str_series):
            patterns.append('currency_format')
        
        if self._is_percentage_column(str_series):
            patterns.append('percentage_format')
        
        # Check for consistent length
        lengths = str_series.str.len()
        if lengths.nunique() == 1:
            patterns.append('fixed_length')
        elif lengths.std() < 2:
            patterns.append('consistent_length')
        
        # Check for leading zeros
        if any(val.startswith('0') and len(val) > 1 for val in str_series):
            patterns.append('leading_zeros')
        
        return patterns
    
    def _get_sample_values(self, series: pd.Series, n: int = 5) -> List[Any]:
        """Get sample values from column"""
        non_null_series = series.dropna()
        if len(non_null_series) == 0:
            return []
        
        sample_size = min(n, len(non_null_series))
        samples = non_null_series.sample(n=sample_size, random_state=42).tolist()
        
        # Convert to JSON-serializable format
        json_samples = []
        for sample in samples:
            if pd.isna(sample):
                json_samples.append(None)
            elif isinstance(sample, (pd.Timestamp, datetime)):
                json_samples.append(sample.isoformat())
            elif isinstance(sample, (np.integer, np.floating)):
                json_samples.append(float(sample))
            else:
                json_samples.append(str(sample))
        
        return json_samples
    
    def _calculate_column_quality_score(self, series: pd.Series) -> float:
        """Calculate data quality score for a column"""
        if len(series) == 0:
            return 0.0
        
        # Completeness score (70% weight)
        completeness = (1 - series.isnull().sum() / len(series)) * 70
        
        # Consistency score (20% weight)
        if series.isnull().all():
            consistency = 0
        else:
            non_null = series.dropna()
            if len(non_null) == 0:
                consistency = 0
            else:
                # Check type consistency
                str_series = non_null.astype(str)
                patterns_score = len(self._detect_column_patterns(series)) * 5
                consistency = min(20, patterns_score)
        
        # Uniqueness bonus (10% weight)
        uniqueness_ratio = series.nunique() / len(series) if len(series) > 0 else 0
        uniqueness = min(10, uniqueness_ratio * 10)
        
        total_score = completeness + consistency + uniqueness
        return round(min(100, total_score), 2)
    
    def _analyze_numeric_column(self, series: pd.Series) -> Dict[str, Any]:
        """Analyze numeric column statistics"""
        try:
            non_null_series = series.dropna()
            if len(non_null_series) == 0:
                return {'min': None, 'max': None, 'mean': None, 'std': None, 'median': None}
            
            return {
                'min': float(non_null_series.min()),
                'max': float(non_null_series.max()),
                'mean': float(non_null_series.mean()),
                'std': float(non_null_series.std()) if len(non_null_series) > 1 else 0.0,
                'median': float(non_null_series.median()),
                'q25': float(non_null_series.quantile(0.25)),
                'q75': float(non_null_series.quantile(0.75)),
                'has_outliers': self._has_outliers(non_null_series),
                'zero_count': int((non_null_series == 0).sum()),
                'negative_count': int((non_null_series < 0).sum())
            }
        except Exception as e:
            logger.error(f"Error analyzing numeric column: {e}")
            return {}
    
    def _analyze_date_column(self, series: pd.Series) -> Dict[str, Any]:
        """Analyze date column statistics"""
        try:
            non_null_series = series.dropna()
            if len(non_null_series) == 0:
                return {'min_date': None, 'max_date': None, 'date_range_days': None}
            
            return {
                'min_date': non_null_series.min().isoformat(),
                'max_date': non_null_series.max().isoformat(),
                'date_range_days': (non_null_series.max() - non_null_series.min()).days,
                'most_common_year': non_null_series.dt.year.mode().iloc[0] if len(non_null_series.dt.year.mode()) > 0 else None
            }
        except Exception as e:
            logger.error(f"Error analyzing date column: {e}")
            return {}
    
    def _analyze_text_column(self, series: pd.Series) -> Dict[str, Any]:
        """Analyze text column statistics"""
        try:
            non_null_series = series.dropna().astype(str)
            if len(non_null_series) == 0:
                return {'avg_length': 0, 'min_length': 0, 'max_length': 0}
            
            lengths = non_null_series.str.len()
            
            return {
                'avg_length': float(lengths.mean()),
                'min_length': int(lengths.min()),
                'max_length': int(lengths.max()),
                'most_common_length': int(lengths.mode().iloc[0]) if len(lengths.mode()) > 0 else 0,
                'has_special_chars': any(not val.isalnum() for val in non_null_series.head(100)),
                'is_uppercase': all(val.isupper() for val in non_null_series.head(100) if val.isalpha()),
                'is_lowercase': all(val.islower() for val in non_null_series.head(100) if val.isalpha())
            }
        except Exception as e:
            logger.error(f"Error analyzing text column: {e}")
            return {}
    
    def _has_outliers(self, series: pd.Series) -> bool:
        """Check if numeric series has outliers using IQR method"""
        try:
            if len(series) < 4:
                return False
            
            q1 = series.quantile(0.25)
            q3 = series.quantile(0.75)
            iqr = q3 - q1
            
            lower_bound = q1 - 1.5 * iqr
            upper_bound = q3 + 1.5 * iqr
            
            outliers = series[(series < lower_bound) | (series > upper_bound)]
            return len(outliers) > 0
        except:
            return False
    
    def _analyze_completeness(self, df: pd.DataFrame) -> Dict[str, Any]:
        """Analyze data completeness"""
        total_cells = len(df) * len(df.columns)
        null_cells = df.isnull().sum().sum()
        
        return {
            'total_cells': total_cells,
            'null_cells': int(null_cells),
            'complete_cells': total_cells - int(null_cells),
            'overall_completeness': float((1 - null_cells / total_cells) * 100) if total_cells > 0 else 0,
            'columns_completeness': {
                col: float((1 - df[col].isnull().sum() / len(df)) * 100) 
                for col in df.columns
            },
            'completely_empty_columns': [col for col in df.columns if df[col].isnull().all()],
            'partially_complete_columns': [col for col in df.columns if 0 < df[col].isnull().sum() < len(df)],
            'complete_rows': int(df.dropna().shape[0]),
            'complete_rows_percentage': float((df.dropna().shape[0] / len(df)) * 100) if len(df) > 0 else 0
        }
    
    def _analyze_data_distribution(self, df: pd.DataFrame) -> Dict[str, Any]:
        """Analyze data distribution patterns"""
        return {
            'numeric_columns': [col for col in df.columns if pd.api.types.is_numeric_dtype(df[col])],
            'date_columns': [col for col in df.columns if pd.api.types.is_datetime64_any_dtype(df[col])],
            'text_columns': [col for col in df.columns if df[col].dtype == 'object'],
            'boolean_columns': [col for col in df.columns if df[col].dtype == 'bool'],
            'mixed_type_columns': self._identify_mixed_type_columns(df),
            'constant_columns': [col for col in df.columns if df[col].nunique() <= 1],
            'high_cardinality_columns': [col for col in df.columns if df[col].nunique() / len(df) > 0.95]
        }
    
    def _identify_mixed_type_columns(self, df: pd.DataFrame) -> List[str]:
        """Identify columns with mixed data types"""
        mixed_columns = []
        
        for col in df.columns:
            if df[col].dtype == 'object':
                non_null = df[col].dropna()
                if len(non_null) == 0:
                    continue
                
                # Check if column has numeric and text values
                numeric_count = 0
                text_count = 0
                
                for value in non_null.head(100):  # Sample first 100
                    try:
                        float(value)
                        numeric_count += 1
                    except (ValueError, TypeError):
                        text_count += 1
                
                if numeric_count > 0 and text_count > 0:
                    mixed_columns.append(col)
        
        return mixed_columns
    
    def _identify_potential_keys(self, df: pd.DataFrame) -> Dict[str, Any]:
        """Identify potential primary keys and foreign keys"""
        potential_keys = {
            'primary_key_candidates': [],
            'composite_key_candidates': [],
            'foreign_key_candidates': []
        }
        
        # Check for single column primary keys
        for col in df.columns:
            if df[col].nunique() == len(df) and not df[col].isnull().any():
                potential_keys['primary_key_candidates'].append(col)
        
        # Check for foreign key patterns (columns with limited unique values that might reference other tables)
        for col in df.columns:
            unique_ratio = df[col].nunique() / len(df)
            if 0.1 < unique_ratio < 0.8:  # Not too unique, not too common
                col_name = str(col).lower()
                if any(suffix in col_name for suffix in ['_id', 'id_', 'key', 'ref']):
                    potential_keys['foreign_key_candidates'].append(col)
        
        return potential_keys
    
    def _analyze_relationships(self, df: pd.DataFrame) -> Dict[str, Any]:
        """Analyze relationships between columns"""
        relationships = {
            'correlated_numeric_pairs': [],
            'hierarchical_relationships': [],
            'functional_dependencies': []
        }
        
        # Analyze numeric correlations
        numeric_cols = [col for col in df.columns if pd.api.types.is_numeric_dtype(df[col])]
        if len(numeric_cols) > 1:
            try:
                corr_matrix = df[numeric_cols].corr()
                
                for i, col1 in enumerate(numeric_cols):
                    for j, col2 in enumerate(numeric_cols[i+1:], i+1):
                        corr_value = corr_matrix.loc[col1, col2]
                        if abs(corr_value) > 0.7:  # Strong correlation
                            relationships['correlated_numeric_pairs'].append({
                                'column1': col1,
                                'column2': col2,
                                'correlation': float(corr_value)
                            })
            except Exception as e:
                logger.debug(f"Error calculating correlations: {e}")
        
        # Look for hierarchical relationships (e.g., country -> state -> city)
        text_cols = [col for col in df.columns if df[col].dtype == 'object']
        for col in text_cols:
            col_name = str(col).lower()
            hierarchical_keywords = ['country', 'state', 'city', 'region', 'department', 'category', 'subcategory']
            if any(keyword in col_name for keyword in hierarchical_keywords):
                relationships['hierarchical_relationships'].append(col)
        
        return relationships
    
    def _identify_quality_flags(self, df: pd.DataFrame) -> List[str]:
        """Identify data quality issues"""
        flags = []
        
        # High missing data
        missing_percentage = (df.isnull().sum().sum() / (len(df) * len(df.columns))) * 100
        if missing_percentage > 20:
            flags.append(f'high_missing_data_{missing_percentage:.1f}_percent')
        
        # Duplicate rows
        if df.duplicated().any():
            duplicate_count = df.duplicated().sum()
            flags.append(f'duplicate_rows_{duplicate_count}')
        
        # Empty columns
        empty_cols = [col for col in df.columns if df[col].isnull().all()]
        if empty_cols:
            flags.append(f'empty_columns_{len(empty_cols)}')
        
        # Single value columns
        single_value_cols = [col for col in df.columns if df[col].nunique() <= 1]
        if single_value_cols:
            flags.append(f'constant_columns_{len(single_value_cols)}')
        
        # Mixed data types
        mixed_cols = self._identify_mixed_type_columns(df)
        if mixed_cols:
            flags.append(f'mixed_type_columns_{len(mixed_cols)}')
        
        return flags
    
    def _generate_summary_stats(self, df: pd.DataFrame) -> Dict[str, Any]:
        """Generate overall summary statistics"""
        return {
            'shape': {'rows': len(df), 'columns': len(df.columns)},
            'data_types_count': df.dtypes.value_counts().to_dict(),
            'memory_usage_bytes': df.memory_usage(deep=True).sum(),
            'completeness_score': float((1 - df.isnull().sum().sum() / (len(df) * len(df.columns))) * 100) if len(df) > 0 and len(df.columns) > 0 else 0,
            'uniqueness_score': float(np.mean([df[col].nunique() / len(df) for col in df.columns if len(df) > 0])) * 100 if len(df) > 0 else 0,
            'processing_timestamp': datetime.now().isoformat()
        }
    
    def _get_fallback_analysis(self, df: pd.DataFrame, sheet_name: str) -> Dict[str, Any]:
        """Provide fallback analysis in case of errors"""
        return {
            'sheet_name': sheet_name,
            'basic_info': {
                'row_count': len(df),
                'column_count': len(df.columns),
                'has_data': len(df) > 0
            },
            'columns_info': {
                str(col): {
                    'name': str(col),
                    'pandas_type': str(df[col].dtype),
                    'null_count': int(df[col].isnull().sum()),
                    'inferred_type': 'unknown'
                } for col in df.columns
            },
            'has_numeric_data': any(pd.api.types.is_numeric_dtype(df[col]) for col in df.columns),
            'has_date_data': any(pd.api.types.is_datetime64_any_dtype(df[col]) for col in df.columns),
            'completeness_percentage': 75.0,
            'error': 'Fallback analysis used due to processing error'
        }