"""Data Cleaner for DataQuality BI Platform"""

import pandas as pd
import numpy as np
from typing import List, Tuple
from ..utils.logger import get_logger

logger = get_logger(__name__)

class DataCleaner:
    def __init__(self, config):
        self.config = config
    
    def clean(self, df: pd.DataFrame) -> Tuple[pd.DataFrame, List[str]]:
        """Clean dataframe and return issues found"""
        issues = []
        cleaned_df = df.copy()
        
        try:
            # Remove duplicate rows
            before_dedup = len(cleaned_df)
            cleaned_df = cleaned_df.drop_duplicates()
            if len(cleaned_df) < before_dedup:
                issues.append(f"Removed {before_dedup - len(cleaned_df)} duplicate rows")
            
            # Handle missing values
            missing_info = self._handle_missing_values(cleaned_df)
            if missing_info:
                issues.extend(missing_info)
            
            # Standardize text data
            text_issues = self._standardize_text_data(cleaned_df)
            if text_issues:
                issues.extend(text_issues)
            
            # Validate numeric data
            numeric_issues = self._validate_numeric_data(cleaned_df)
            if numeric_issues:
                issues.extend(numeric_issues)
            
            return cleaned_df, issues
            
        except Exception as e:
            logger.error(f"Error in data cleaning: {e}")
            return df, [f"Cleaning error: {str(e)}"]
    
    def _handle_missing_values(self, df: pd.DataFrame) -> List[str]:
        """Handle missing values in dataframe"""
        issues = []
        
        # Report missing value statistics
        missing_stats = df.isnull().sum()
        high_missing_cols = missing_stats[missing_stats > len(df) * 0.5].index.tolist()
        
        if high_missing_cols:
            issues.append(f"High missing values in columns: {high_missing_cols}")
        
        return issues
    
    def _standardize_text_data(self, df: pd.DataFrame) -> List[str]:
        """Standardize text columns"""
        issues = []
        
        for col in df.select_dtypes(include=['object']).columns:
            # Strip whitespace
            df[col] = df[col].astype(str).str.strip()
            
            # Check for inconsistent casing
            non_null_values = df[col].dropna()
            if len(non_null_values) > 0:
                unique_lower = non_null_values.str.lower().nunique()
                unique_original = non_null_values.nunique()
                
                if unique_lower < unique_original:
                    issues.append(f"Inconsistent casing detected in column: {col}")
        
        return issues
    
    def _validate_numeric_data(self, df: pd.DataFrame) -> List[str]:
        """Validate numeric columns for outliers and invalid values"""
        issues = []
        
        numeric_cols = df.select_dtypes(include=[np.number]).columns
        
        for col in numeric_cols:
            series = df[col]
            
            # Check for outliers using IQR method
            Q1 = series.quantile(0.25)
            Q3 = series.quantile(0.75)
            IQR = Q3 - Q1
            lower_bound = Q1 - 1.5 * IQR
            upper_bound = Q3 + 1.5 * IQR
            
            outliers = series[(series < lower_bound) | (series > upper_bound)]
            if len(outliers) > 0:
                issues.append(f"Column '{col}' has {len(outliers)} potential outliers")
            
            # Check for negative values in columns that should be positive
            if any(keyword in col.lower() for keyword in ['price', 'amount', 'quantity', 'count']):
                negative_count = (series < 0).sum()
                if negative_count > 0:
                    issues.append(f"Column '{col}' has {negative_count} negative values")
        
        return issues