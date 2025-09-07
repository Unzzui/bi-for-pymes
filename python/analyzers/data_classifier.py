"""
Data Classifier for DataQuality BI Platform
Intelligent classification of data types and semantic meaning
"""

import pandas as pd
import numpy as np
from typing import Dict, List, Any, Optional, Tuple, Set
import re
from datetime import datetime
from ..utils.logger import get_logger

logger = get_logger(__name__)

class DataClassifier:
    """
    Advanced data type classifier with semantic understanding
    """
    
    def __init__(self, config):
        self.config = config
        
        # Semantic patterns for different business data types
        self.semantic_patterns = {
            'financial': {
                'keywords': ['price', 'cost', 'amount', 'total', 'subtotal', 'tax', 'discount', 
                           'revenue', 'sales', 'income', 'expense', 'salary', 'wage', 'budget'],
                'currency_symbols': ['$', '€', '£', '¥', 'USD', 'EUR', 'GBP', 'JPY'],
                'patterns': [r'\$\d+', r'\d+\.\d{2}$', r'\d{1,3}(,\d{3})*(\.\d{2})?']
            },
            'temporal': {
                'keywords': ['date', 'time', 'timestamp', 'created', 'updated', 'born', 'year', 
                           'month', 'day', 'hour', 'minute', 'ago', 'since'],
                'formats': ['%Y-%m-%d', '%m/%d/%Y', '%d-%m-%Y', '%Y-%m-%d %H:%M:%S']
            },
            'identity': {
                'keywords': ['id', 'key', 'uuid', 'guid', 'identifier', 'code', 'number', 
                           'ssn', 'tax_id', 'customer_id', 'user_id'],
                'patterns': [r'^[A-Z]\d+$', r'^[a-f0-9-]{8,}$', r'^\d{4,}$']
            },
            'contact': {
                'keywords': ['email', 'phone', 'tel', 'mobile', 'address', 'street', 'city', 
                           'state', 'country', 'zip', 'postal'],
                'patterns': {
                    'email': r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$',
                    'phone': r'^\+?\d{1,4}[-.\s]?\(?\d{1,4}\)?[-.\s]?\d{1,4}[-.\s]?\d{1,9}$',
                    'postal': r'^\d{5}(-\d{4})?$'
                }
            },
            'categorical': {
                'keywords': ['category', 'type', 'status', 'level', 'grade', 'class', 
                           'department', 'division', 'group', 'segment'],
                'indicators': ['low_cardinality', 'repeated_values', 'enum_like']
            },
            'measurement': {
                'keywords': ['weight', 'height', 'length', 'width', 'depth', 'volume', 
                           'area', 'temperature', 'speed', 'count', 'quantity'],
                'units': ['kg', 'lb', 'cm', 'm', 'ft', 'in', 'L', 'ml', '°C', '°F', 'mph', 'km/h']
            },
            'percentage': {
                'keywords': ['rate', 'percent', 'percentage', 'ratio', 'proportion'],
                'patterns': [r'\d+\.?\d*%', r'0\.\d+', r'^\d{1,2}(\.\d+)?$']
            }
        }
        
        # Data quality patterns
        self.quality_indicators = {
            'high_quality': ['consistent_format', 'no_nulls', 'valid_range', 'unique_ids'],
            'medium_quality': ['some_nulls', 'mostly_consistent', 'reasonable_range'],
            'low_quality': ['many_nulls', 'inconsistent_format', 'outliers', 'duplicate_ids']
        }
    
    def classify(self, df: pd.DataFrame) -> Dict[str, Any]:
        """
        Perform comprehensive data classification
        """
        try:
            logger.info(f"Classifying data types for {len(df.columns)} columns")
            
            classification_result = {
                'column_classifications': {},
                'semantic_groups': {},
                'data_types_summary': self._summarize_data_types(df),
                'business_context': self._infer_business_context(df),
                'data_relationships': self._analyze_data_relationships(df),
                'quality_assessment': self._assess_data_quality(df)
            }
            
            # Classify each column
            for col in df.columns:
                col_classification = self._classify_column(df[col], str(col))
                classification_result['column_classifications'][str(col)] = col_classification
            
            # Group columns by semantic type
            classification_result['semantic_groups'] = self._group_by_semantics(
                classification_result['column_classifications']
            )
            
            # Create simplified type lists for backward compatibility
            classification_result.update(self._create_type_lists(classification_result['column_classifications']))
            
            logger.info(f"Data classification completed: {len(classification_result['semantic_groups'])} semantic groups identified")
            
            return classification_result
            
        except Exception as e:
            logger.error(f"Error in data classification: {e}")
            return self._get_fallback_classification(df)
    
    def _classify_column(self, series: pd.Series, col_name: str) -> Dict[str, Any]:
        """Classify individual column with comprehensive analysis"""
        try:
            classification = {
                'column_name': col_name,
                'pandas_dtype': str(series.dtype),
                'semantic_type': None,
                'business_type': None,
                'data_format': None,
                'confidence_score': 0.0,
                'patterns_detected': [],
                'quality_indicators': [],
                'suggested_processing': []
            }
            
            # Skip empty columns
            if series.isnull().all():
                classification.update({
                    'semantic_type': 'null',
                    'business_type': 'empty',
                    'confidence_score': 1.0
                })
                return classification
            
            # Get non-null data for analysis
            non_null_series = series.dropna()
            
            # Primary type classification
            primary_type, confidence = self._determine_primary_type(series, col_name)
            classification['semantic_type'] = primary_type
            classification['confidence_score'] = confidence
            
            # Business context classification
            business_type = self._determine_business_type(series, col_name)
            classification['business_type'] = business_type
            
            # Pattern detection
            patterns = self._detect_data_patterns(non_null_series, col_name)
            classification['patterns_detected'] = patterns
            
            # Format detection
            data_format = self._detect_data_format(non_null_series, primary_type)
            classification['data_format'] = data_format
            
            # Quality assessment
            quality_indicators = self._assess_column_quality(series, primary_type)
            classification['quality_indicators'] = quality_indicators
            
            # Processing suggestions
            processing_suggestions = self._suggest_processing(series, classification)
            classification['suggested_processing'] = processing_suggestions
            
            return classification
            
        except Exception as e:
            logger.error(f"Error classifying column {col_name}: {e}")
            return {
                'column_name': col_name,
                'pandas_dtype': str(series.dtype),
                'semantic_type': 'unknown',
                'business_type': 'unknown',
                'confidence_score': 0.0,
                'error': str(e)
            }
    
    def _determine_primary_type(self, series: pd.Series, col_name: str) -> Tuple[str, float]:
        """Determine primary semantic type with confidence score"""
        
        # Handle already-typed data
        if pd.api.types.is_numeric_dtype(series):
            return self._classify_numeric_type(series, col_name)
        elif pd.api.types.is_datetime64_any_dtype(series):
            return 'datetime', 0.95
        elif pd.api.types.is_bool_dtype(series):
            return 'boolean', 0.98
        
        # Analyze text/object data
        non_null_series = series.dropna()
        if len(non_null_series) == 0:
            return 'null', 1.0
        
        str_series = non_null_series.astype(str)
        col_lower = col_name.lower()
        
        # Check for specific patterns with confidence scores
        type_scores = {}
        
        # Date/time patterns
        date_score = self._score_datetime_patterns(str_series, col_lower)
        if date_score > 0:
            type_scores['datetime'] = date_score
        
        # Numeric patterns (in text)
        numeric_score = self._score_numeric_patterns(str_series, col_lower)
        if numeric_score > 0:
            type_scores['numeric_text'] = numeric_score
        
        # Identifier patterns
        id_score = self._score_identifier_patterns(str_series, col_lower)
        if id_score > 0:
            type_scores['identifier'] = id_score
        
        # Contact patterns
        contact_score = self._score_contact_patterns(str_series, col_lower)
        if contact_score > 0:
            type_scores['contact'] = contact_score
        
        # Categorical patterns
        categorical_score = self._score_categorical_patterns(series, col_lower)
        if categorical_score > 0:
            type_scores['categorical'] = categorical_score
        
        # Return the highest scoring type
        if type_scores:
            best_type = max(type_scores.items(), key=lambda x: x[1])
            return best_type[0], min(0.95, best_type[1])
        
        # Default to text
        return 'text', 0.6
    
    def _classify_numeric_type(self, series: pd.Series, col_name: str) -> Tuple[str, float]:
        """Classify numeric data into subtypes"""
        col_lower = col_name.lower()
        non_null = series.dropna()
        
        if len(non_null) == 0:
            return 'numeric', 0.8
        
        # Check for financial data
        if any(keyword in col_lower for keyword in self.semantic_patterns['financial']['keywords']):
            return 'financial', 0.9
        
        # Check for percentages (values between 0 and 1 or 0 and 100)
        if (non_null >= 0).all() and (non_null <= 1).all():
            return 'percentage', 0.85
        elif (non_null >= 0).all() and (non_null <= 100).all() and 'percent' in col_lower:
            return 'percentage', 0.9
        
        # Check for measurements
        if any(keyword in col_lower for keyword in self.semantic_patterns['measurement']['keywords']):
            return 'measurement', 0.8
        
        # Check for counts (integer values, non-negative)
        if non_null.dtype in ['int64', 'int32'] and (non_null >= 0).all():
            if 'count' in col_lower or 'number' in col_lower or 'qty' in col_lower:
                return 'count', 0.85
        
        # Check for identifiers (integers with high uniqueness)
        if non_null.dtype in ['int64', 'int32'] and series.nunique() / len(series) > 0.8:
            if any(keyword in col_lower for keyword in ['id', 'key', 'number']):
                return 'identifier', 0.9
        
        return 'numeric', 0.8
    
    def _score_datetime_patterns(self, str_series: pd.Series, col_name: str) -> float:
        """Score likelihood of datetime data"""
        score = 0.0
        
        # Column name indicators
        if any(keyword in col_name for keyword in self.semantic_patterns['temporal']['keywords']):
            score += 0.3
        
        # Pattern matching
        date_patterns = [
            r'\d{4}-\d{2}-\d{2}',  # YYYY-MM-DD
            r'\d{2}/\d{2}/\d{4}',  # MM/DD/YYYY
            r'\d{1,2}/\d{1,2}/\d{4}',  # M/D/YYYY
            r'\d{2}-\d{2}-\d{4}',  # MM-DD-YYYY
        ]
        
        pattern_matches = 0
        sample_size = min(100, len(str_series))
        sample_data = str_series.head(sample_size)
        
        for value in sample_data:
            if any(re.search(pattern, str(value)) for pattern in date_patterns):
                pattern_matches += 1
        
        pattern_score = pattern_matches / sample_size
        score += pattern_score * 0.7
        
        return min(1.0, score)
    
    def _score_numeric_patterns(self, str_series: pd.Series, col_name: str) -> float:
        """Score likelihood of numeric data in text format"""
        score = 0.0
        
        # Financial keywords
        if any(keyword in col_name for keyword in self.semantic_patterns['financial']['keywords']):
            score += 0.4
        
        # Try to convert to numeric
        numeric_count = 0
        sample_size = min(100, len(str_series))
        sample_data = str_series.head(sample_size)
        
        for value in sample_data:
            # Clean value (remove currency symbols, commas)
            clean_value = re.sub(r'[$,€£¥]', '', str(value))
            try:
                float(clean_value)
                numeric_count += 1
            except (ValueError, TypeError):
                continue
        
        conversion_rate = numeric_count / sample_size
        score += conversion_rate * 0.6
        
        return min(1.0, score)
    
    def _score_identifier_patterns(self, str_series: pd.Series, col_name: str) -> float:
        """Score likelihood of identifier data"""
        score = 0.0
        
        # Column name indicators
        if any(keyword in col_name for keyword in self.semantic_patterns['identity']['keywords']):
            score += 0.5
        
        # Uniqueness check
        uniqueness_ratio = str_series.nunique() / len(str_series)
        if uniqueness_ratio > 0.95:
            score += 0.3
        elif uniqueness_ratio > 0.8:
            score += 0.2
        
        # Pattern matching
        id_patterns = [
            r'^[A-Z]{2,}\d+$',  # ABC123
            r'^\d+$',           # 123456
            r'^[a-f0-9-]{8,}$', # UUID-like
            r'^[A-Z]\d+$',      # A123
        ]
        
        pattern_matches = 0
        sample_size = min(100, len(str_series))
        sample_data = str_series.head(sample_size)
        
        for value in sample_data:
            if any(re.match(pattern, str(value)) for pattern in id_patterns):
                pattern_matches += 1
        
        pattern_score = pattern_matches / sample_size
        score += pattern_score * 0.2
        
        return min(1.0, score)
    
    def _score_contact_patterns(self, str_series: pd.Series, col_name: str) -> float:
        """Score likelihood of contact information"""
        score = 0.0
        
        # Column name indicators
        if any(keyword in col_name for keyword in self.semantic_patterns['contact']['keywords']):
            score += 0.4
        
        # Pattern matching for specific contact types
        sample_size = min(100, len(str_series))
        sample_data = str_series.head(sample_size)
        
        email_matches = sum(1 for value in sample_data 
                           if re.match(self.semantic_patterns['contact']['patterns']['email'], str(value)))
        phone_matches = sum(1 for value in sample_data 
                           if re.match(self.semantic_patterns['contact']['patterns']['phone'], str(value)))
        
        if email_matches / sample_size > 0.8:
            score += 0.6
        elif phone_matches / sample_size > 0.8:
            score += 0.6
        
        return min(1.0, score)
    
    def _score_categorical_patterns(self, series: pd.Series, col_name: str) -> float:
        """Score likelihood of categorical data"""
        score = 0.0
        
        # Column name indicators
        if any(keyword in col_name for keyword in self.semantic_patterns['categorical']['keywords']):
            score += 0.3
        
        # Cardinality check
        unique_ratio = series.nunique() / len(series)
        if unique_ratio < 0.1:  # Very low cardinality
            score += 0.4
        elif unique_ratio < 0.3:  # Medium-low cardinality
            score += 0.3
        elif unique_ratio < 0.5:  # Medium cardinality
            score += 0.2
        
        # Check for typical categorical values
        if series.nunique() < 50:  # Reasonable number of categories
            str_series = series.astype(str).str.lower()
            categorical_words = ['yes', 'no', 'true', 'false', 'active', 'inactive', 
                               'high', 'medium', 'low', 'small', 'large', 'good', 'bad']
            
            if any(word in str_series.values for word in categorical_words):
                score += 0.3
        
        return min(1.0, score)
    
    def _determine_business_type(self, series: pd.Series, col_name: str) -> str:
        """Determine business context type"""
        col_lower = col_name.lower()
        
        # Financial indicators
        financial_keywords = self.semantic_patterns['financial']['keywords']
        if any(keyword in col_lower for keyword in financial_keywords):
            return 'financial'
        
        # Customer/People indicators
        people_keywords = ['customer', 'client', 'person', 'employee', 'user', 'contact']
        if any(keyword in col_lower for keyword in people_keywords):
            return 'customer_data'
        
        # Product indicators
        product_keywords = ['product', 'item', 'sku', 'inventory', 'stock']
        if any(keyword in col_lower for keyword in product_keywords):
            return 'product_data'
        
        # Operational indicators
        operational_keywords = ['operation', 'process', 'workflow', 'status', 'stage']
        if any(keyword in col_lower for keyword in operational_keywords):
            return 'operational_data'
        
        # Marketing/Sales indicators
        marketing_keywords = ['campaign', 'marketing', 'sales', 'lead', 'conversion']
        if any(keyword in col_lower for keyword in marketing_keywords):
            return 'marketing_data'
        
        return 'general'
    
    def _detect_data_patterns(self, series: pd.Series, col_name: str) -> List[str]:
        """Detect specific data patterns"""
        patterns = []
        str_series = series.astype(str)
        
        # Length consistency
        lengths = str_series.str.len()
        if lengths.nunique() == 1:
            patterns.append('fixed_length')
        elif lengths.std() < 2:
            patterns.append('consistent_length')
        
        # Case patterns
        if all(val.isupper() for val in str_series.head(50) if val.isalpha()):
            patterns.append('uppercase')
        elif all(val.islower() for val in str_series.head(50) if val.isalpha()):
            patterns.append('lowercase')
        elif all(val.istitle() for val in str_series.head(50) if val.isalpha()):
            patterns.append('title_case')
        
        # Special character patterns
        if any('-' in val for val in str_series.head(50)):
            patterns.append('contains_hyphens')
        if any('_' in val for val in str_series.head(50)):
            patterns.append('contains_underscores')
        if any('@' in val for val in str_series.head(50)):
            patterns.append('contains_at_symbol')
        
        # Leading zeros
        if any(val.startswith('0') and len(val) > 1 and val.isdigit() for val in str_series.head(50)):
            patterns.append('leading_zeros')
        
        return patterns
    
    def _detect_data_format(self, series: pd.Series, semantic_type: str) -> Optional[str]:
        """Detect specific data format"""
        if semantic_type == 'datetime':
            return self._detect_date_format(series)
        elif semantic_type == 'numeric_text':
            return self._detect_numeric_format(series)
        elif semantic_type == 'contact':
            return self._detect_contact_format(series)
        
        return None
    
    def _detect_date_format(self, series: pd.Series) -> str:
        """Detect date format pattern"""
        str_series = series.astype(str)
        sample_value = str_series.iloc[0]
        
        # Common date formats
        formats = [
            ('%Y-%m-%d', r'\d{4}-\d{2}-\d{2}'),
            ('%m/%d/%Y', r'\d{2}/\d{2}/\d{4}'),
            ('%d-%m-%Y', r'\d{2}-\d{2}-\d{4}'),
            ('%Y-%m-%d %H:%M:%S', r'\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}'),
        ]
        
        for format_str, pattern in formats:
            if re.match(pattern, sample_value):
                return format_str
        
        return 'unknown_date_format'
    
    def _detect_numeric_format(self, series: pd.Series) -> str:
        """Detect numeric format (currency, percentage, etc.)"""
        str_series = series.astype(str)
        sample_values = str_series.head(10)
        
        # Currency detection
        if any('$' in val for val in sample_values):
            return 'currency_usd'
        elif any('€' in val for val in sample_values):
            return 'currency_eur'
        elif any('£' in val for val in sample_values):
            return 'currency_gbp'
        
        # Percentage detection
        if any('%' in val for val in sample_values):
            return 'percentage'
        
        # Decimal places
        decimal_places = []
        for val in sample_values:
            clean_val = re.sub(r'[^\d.]', '', val)
            if '.' in clean_val:
                decimal_places.append(len(clean_val.split('.')[1]))
        
        if decimal_places and all(dp == decimal_places[0] for dp in decimal_places):
            return f'decimal_{decimal_places[0]}_places'
        
        return 'numeric'
    
    def _detect_contact_format(self, series: pd.Series) -> str:
        """Detect contact information format"""
        str_series = series.astype(str)
        sample_value = str_series.iloc[0]
        
        if '@' in sample_value:
            return 'email'
        elif re.match(r'^\+?\d', sample_value):
            return 'phone'
        
        return 'contact_other'
    
    def _assess_column_quality(self, series: pd.Series, semantic_type: str) -> List[str]:
        """Assess data quality indicators for column"""
        indicators = []
        
        # Completeness
        null_percentage = series.isnull().sum() / len(series)
        if null_percentage == 0:
            indicators.append('no_nulls')
        elif null_percentage < 0.1:
            indicators.append('few_nulls')
        elif null_percentage < 0.3:
            indicators.append('some_nulls')
        else:
            indicators.append('many_nulls')
        
        # Uniqueness (for identifiers)
        if semantic_type == 'identifier':
            uniqueness = series.nunique() / len(series)
            if uniqueness == 1.0:
                indicators.append('unique_values')
            elif uniqueness > 0.9:
                indicators.append('mostly_unique')
            else:
                indicators.append('duplicate_values')
        
        # Consistency (pattern matching)
        if semantic_type in ['datetime', 'contact', 'identifier']:
            # Check if values follow consistent patterns
            str_series = series.dropna().astype(str)
            if len(str_series) > 1:
                lengths = str_series.str.len()
                if lengths.std() < 2:
                    indicators.append('consistent_format')
                else:
                    indicators.append('inconsistent_format')
        
        return indicators
    
    def _suggest_processing(self, series: pd.Series, classification: Dict) -> List[str]:
        """Suggest data processing steps"""
        suggestions = []
        semantic_type = classification['semantic_type']
        
        # Null handling
        null_percentage = series.isnull().sum() / len(series)
        if null_percentage > 0:
            if null_percentage < 0.1:
                suggestions.append('fill_nulls_with_default')
            elif null_percentage < 0.5:
                suggestions.append('fill_nulls_with_median_or_mode')
            else:
                suggestions.append('consider_dropping_column')
        
        # Type conversion suggestions
        if semantic_type == 'numeric_text':
            suggestions.append('convert_to_numeric')
        elif semantic_type == 'datetime':
            suggestions.append('parse_datetime')
        elif semantic_type == 'categorical' and series.nunique() < 20:
            suggestions.append('convert_to_category_dtype')
        
        # Data cleaning
        if 'inconsistent_format' in classification.get('quality_indicators', []):
            suggestions.append('standardize_format')
        
        if 'many_nulls' in classification.get('quality_indicators', []):
            suggestions.append('investigate_missing_data_pattern')
        
        return suggestions
    
    def _group_by_semantics(self, column_classifications: Dict) -> Dict[str, List[str]]:
        """Group columns by their semantic types"""
        groups = {}
        
        for col_name, classification in column_classifications.items():
            semantic_type = classification['semantic_type']
            if semantic_type not in groups:
                groups[semantic_type] = []
            groups[semantic_type].append(col_name)
        
        return groups
    
    def _create_type_lists(self, column_classifications: Dict) -> Dict[str, List[str]]:
        """Create simplified type lists for backward compatibility"""
        type_lists = {
            'numeric_columns': [],
            'date_columns': [],
            'text_columns': [],
            'categorical_columns': [],
            'identifier_columns': [],
            'contact_columns': [],
            'financial_columns': []
        }
        
        for col_name, classification in column_classifications.items():
            semantic_type = classification['semantic_type']
            business_type = classification.get('business_type', '')
            
            # Map to simplified categories
            if semantic_type in ['numeric', 'numeric_text', 'financial', 'measurement', 'count']:
                type_lists['numeric_columns'].append(col_name)
            elif semantic_type in ['datetime']:
                type_lists['date_columns'].append(col_name)
            elif semantic_type in ['categorical']:
                type_lists['categorical_columns'].append(col_name)
            elif semantic_type in ['identifier']:
                type_lists['identifier_columns'].append(col_name)
            elif semantic_type in ['contact']:
                type_lists['contact_columns'].append(col_name)
            else:
                type_lists['text_columns'].append(col_name)
            
            # Business type mapping
            if business_type == 'financial' or semantic_type == 'financial':
                type_lists['financial_columns'].append(col_name)
        
        return type_lists
    
    def _summarize_data_types(self, df: pd.DataFrame) -> Dict[str, Any]:
        """Summarize data types distribution"""
        return {
            'total_columns': len(df.columns),
            'pandas_dtypes': df.dtypes.value_counts().to_dict(),
            'memory_usage_mb': df.memory_usage(deep=True).sum() / (1024 * 1024),
            'has_missing_data': df.isnull().any().any(),
            'missing_data_columns': df.columns[df.isnull().any()].tolist()
        }
    
    def _infer_business_context(self, df: pd.DataFrame) -> Dict[str, Any]:
        """Infer overall business context from column names"""
        all_columns = ' '.join(df.columns).lower()
        
        context_scores = {}
        
        # Score different business contexts
        contexts = {
            'sales': ['sales', 'revenue', 'customer', 'order', 'product', 'price'],
            'hr': ['employee', 'salary', 'department', 'hire', 'performance'],
            'finance': ['cost', 'expense', 'budget', 'profit', 'tax', 'invoice'],
            'operations': ['inventory', 'stock', 'production', 'process', 'quality'],
            'marketing': ['campaign', 'lead', 'conversion', 'click', 'impression']
        }
        
        for context, keywords in contexts.items():
            score = sum(1 for keyword in keywords if keyword in all_columns)
            if score > 0:
                context_scores[context] = score
        
        primary_context = max(context_scores.items(), key=lambda x: x[1])[0] if context_scores else 'general'
        
        return {
            'primary_context': primary_context,
            'context_scores': context_scores,
            'confidence': context_scores.get(primary_context, 0) / len(df.columns)
        }
    
    def _analyze_data_relationships(self, df: pd.DataFrame) -> Dict[str, Any]:
        """Analyze relationships between data types"""
        relationships = {
            'potential_joins': [],
            'hierarchical_fields': [],
            'dependent_fields': []
        }
        
        # Look for potential foreign key relationships
        id_columns = [col for col in df.columns if 'id' in col.lower()]
        for id_col in id_columns:
            if df[id_col].nunique() / len(df) > 0.8:  # High uniqueness suggests FK
                relationships['potential_joins'].append(id_col)
        
        # Look for hierarchical relationships
        hierarchical_patterns = [
            ('country', 'state', 'city'),
            ('category', 'subcategory'),
            ('department', 'team'),
            ('year', 'month', 'day')
        ]
        
        columns_lower = [col.lower() for col in df.columns]
        for pattern in hierarchical_patterns:
            if all(any(p in col for col in columns_lower) for p in pattern):
                relationships['hierarchical_fields'].extend(pattern)
        
        return relationships
    
    def _assess_data_quality(self, df: pd.DataFrame) -> Dict[str, Any]:
        """Assess overall data quality"""
        return {
            'completeness_score': (1 - df.isnull().sum().sum() / (len(df) * len(df.columns))) * 100,
            'consistency_issues': len([col for col in df.columns if df[col].dtype == 'object' and df[col].nunique() / len(df) > 0.8]),
            'duplicate_rows': df.duplicated().sum(),
            'columns_with_nulls': df.isnull().any().sum(),
            'data_quality_grade': self._calculate_quality_grade(df)
        }
    
    def _calculate_quality_grade(self, df: pd.DataFrame) -> str:
        """Calculate overall data quality grade"""
        completeness = (1 - df.isnull().sum().sum() / (len(df) * len(df.columns))) * 100
        
        if completeness >= 95:
            return 'A'
        elif completeness >= 85:
            return 'B'
        elif completeness >= 70:
            return 'C'
        elif completeness >= 50:
            return 'D'
        else:
            return 'F'
    
    def _get_fallback_classification(self, df: pd.DataFrame) -> Dict[str, Any]:
        """Provide fallback classification in case of errors"""
        return {
            'column_classifications': {
                str(col): {
                    'column_name': str(col),
                    'pandas_dtype': str(df[col].dtype),
                    'semantic_type': 'unknown',
                    'confidence_score': 0.0
                } for col in df.columns
            },
            'semantic_groups': {'unknown': list(df.columns)},
            'numeric_columns': [col for col in df.columns if pd.api.types.is_numeric_dtype(df[col])],
            'date_columns': [col for col in df.columns if pd.api.types.is_datetime64_any_dtype(df[col])],
            'text_columns': [col for col in df.columns if df[col].dtype == 'object'],
            'categorical_columns': [],
            'error': 'Fallback classification used'
        }