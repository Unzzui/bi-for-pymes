"""Data validators for DataQuality BI Platform"""

import pandas as pd
from pathlib import Path
from typing import List, Dict, Any

def validate_dataframe(df: pd.DataFrame) -> Dict[str, Any]:
    """Validate dataframe quality and structure"""
    
    if df is None:
        return {'valid': False, 'issues': ['DataFrame is None']}
    
    if df.empty:
        return {'valid': False, 'issues': ['DataFrame is empty']}
    
    issues = []
    warnings = []
    
    # Check dimensions
    if len(df) < 2:
        issues.append(f"Very few rows: {len(df)}")
    
    if len(df.columns) < 1:
        issues.append("No columns found")
    
    # Check for excessive missing data
    missing_percentage = (df.isnull().sum().sum() / (len(df) * len(df.columns))) * 100
    if missing_percentage > 50:
        issues.append(f"High missing data percentage: {missing_percentage:.1f}%")
    elif missing_percentage > 20:
        warnings.append(f"Moderate missing data: {missing_percentage:.1f}%")
    
    return {
        'valid': len(issues) == 0,
        'issues': issues,
        'warnings': warnings,
        'row_count': len(df),
        'column_count': len(df.columns),
        'missing_percentage': missing_percentage
    }

def validate_file_path(file_path: str, supported_extensions: List[str] = None) -> Dict[str, Any]:
    """Validate file path and basic properties"""
    
    if supported_extensions is None:
        supported_extensions = ['.xlsx', '.xls', '.csv']
    
    try:
        path = Path(file_path)
        
        result = {
            'valid': True,
            'issues': [],
            'file_info': {
                'exists': path.exists(),
                'is_file': path.is_file() if path.exists() else False,
                'extension': path.suffix.lower(),
                'size_bytes': path.stat().st_size if path.exists() else 0
            }
        }
        
        # Check existence
        if not path.exists():
            result['valid'] = False
            result['issues'].append('File does not exist')
            return result
        
        # Check if it's a file
        if not path.is_file():
            result['valid'] = False
            result['issues'].append('Path is not a file')
            return result
        
        # Check extension
        if path.suffix.lower() not in supported_extensions:
            result['valid'] = False
            result['issues'].append(f'Unsupported file extension: {path.suffix}')
        
        # Check file size (100MB limit)
        max_size = 100 * 1024 * 1024  # 100MB
        if result['file_info']['size_bytes'] > max_size:
            result['valid'] = False
            result['issues'].append(f'File too large: {result["file_info"]["size_bytes"] / (1024*1024):.1f}MB')
        
        return result
        
    except Exception as e:
        return {
            'valid': False,
            'issues': [f'Error validating file path: {str(e)}'],
            'file_info': {'error': str(e)}
        }