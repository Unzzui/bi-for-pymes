"""
Base Extractor for DataQuality BI Platform
Abstract base class for all data extractors
"""

from abc import ABC, abstractmethod
from typing import List, Dict, Any, Optional
import pandas as pd
from pathlib import Path
from ..utils.logger import get_logger

logger = get_logger(__name__)

class ExtractionResult:
    """Container for extraction results"""
    
    def __init__(self, sheet_name: str, dataframe: pd.DataFrame):
        self.sheet_name = sheet_name
        self.dataframe = dataframe
        self.metadata = {
            'rows': len(dataframe),
            'columns': len(dataframe.columns),
            'memory_usage': dataframe.memory_usage(deep=True).sum(),
            'has_data': not dataframe.empty,
            'column_names': list(dataframe.columns)
        }
        self.warnings = []
        self.extraction_issues = []
    
    def add_warning(self, message: str):
        """Add a warning message"""
        self.warnings.append(message)
        logger.warning(f"Sheet '{self.sheet_name}': {message}")
    
    def add_issue(self, issue: str):
        """Add an extraction issue"""
        self.extraction_issues.append(issue)
        logger.warning(f"Extraction issue in '{self.sheet_name}': {issue}")
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert to dictionary format"""
        return {
            'sheet_name': self.sheet_name,
            'dataframe': self.dataframe,  # This will need special handling for JSON
            'metadata': self.metadata,
            'warnings': self.warnings,
            'extraction_issues': self.extraction_issues
        }

class BaseExtractor(ABC):
    """
    Abstract base class for data extractors
    Provides common functionality and interface for all extractors
    """
    
    def __init__(self, config):
        self.config = config
        
        # Common extraction parameters
        self.max_rows = getattr(config.processing, 'max_rows_per_sheet', 100000)
        self.skip_empty_rows = True
        self.skip_empty_columns = True
        self.header_detection_rows = 10
        
        # Data validation thresholds
        self.min_data_rows = 2  # Minimum rows to consider valid data
        self.min_data_columns = 1  # Minimum columns to consider valid data
        self.max_empty_percentage = 90  # Maximum percentage of empty cells allowed
    
    @abstractmethod
    def extract(self, file_path: str) -> List[ExtractionResult]:
        """
        Extract data from file
        
        Args:
            file_path: Path to the file to extract
            
        Returns:
            List of ExtractionResult objects, one per sheet/dataset
        """
        pass
    
    @abstractmethod
    def validate_file(self, file_path: str) -> bool:
        """
        Validate that file can be processed
        
        Args:
            file_path: Path to the file
            
        Returns:
            True if file can be processed, False otherwise
        """
        pass
    
    def _validate_dataframe(self, df: pd.DataFrame, sheet_name: str) -> ExtractionResult:
        """
        Validate extracted dataframe and create result object
        """
        result = ExtractionResult(sheet_name, df)
        
        # Check if dataframe has meaningful data
        if df.empty:
            result.add_issue("Sheet is empty")
            return result
        
        # Check minimum dimensions
        if len(df) < self.min_data_rows:
            result.add_warning(f"Only {len(df)} rows found, might not be meaningful data")
        
        if len(df.columns) < self.min_data_columns:
            result.add_warning(f"Only {len(df.columns)} columns found")
        
        # Check for excessive empty data
        total_cells = len(df) * len(df.columns)
        empty_cells = df.isnull().sum().sum()
        empty_percentage = (empty_cells / total_cells) * 100 if total_cells > 0 else 100
        
        if empty_percentage > self.max_empty_percentage:
            result.add_warning(f"High percentage of empty cells: {empty_percentage:.1f}%")
        
        # Check for completely empty columns
        empty_columns = df.columns[df.isnull().all()].tolist()
        if empty_columns:
            result.add_warning(f"Found {len(empty_columns)} completely empty columns")
        
        # Check for completely empty rows
        empty_rows = df.index[df.isnull().all(axis=1)].tolist()
        if empty_rows:
            result.add_warning(f"Found {len(empty_rows)} completely empty rows")
        
        return result
    
    def _detect_header_row(self, df: pd.DataFrame) -> int:
        """
        Intelligently detect which row contains the header
        
        Args:
            df: DataFrame to analyze
            
        Returns:
            Row index that likely contains the header (0-based)
        """
        if len(df) == 0:
            return 0
        
        # Look at first N rows to find header
        search_rows = min(self.header_detection_rows, len(df))
        
        best_header_row = 0
        best_score = -1
        
        for row_idx in range(search_rows):
            score = self._score_header_row(df, row_idx)
            
            if score > best_score:
                best_score = score
                best_header_row = row_idx
            
            # If we find a very good header, stop searching
            if score > 0.8:
                break
        
        return best_header_row
    
    def _score_header_row(self, df: pd.DataFrame, row_idx: int) -> float:
        """
        Score how likely a row is to be a header
        
        Args:
            df: DataFrame to analyze
            row_idx: Row index to score
            
        Returns:
            Score between 0 and 1, higher is more likely to be header
        """
        try:
            if row_idx >= len(df):
                return 0.0
            
            row = df.iloc[row_idx]
            score = 0.0
            
            # Check for text values (headers are usually text)
            text_count = sum(1 for val in row if isinstance(val, str) and val.strip())
            score += (text_count / len(row)) * 0.4
            
            # Check for non-null values
            non_null_count = sum(1 for val in row if pd.notna(val))
            score += (non_null_count / len(row)) * 0.3
            
            # Check for reasonable header names (no special characters, reasonable length)
            reasonable_names = sum(1 for val in row 
                                 if isinstance(val, str) and 
                                 1 <= len(val.strip()) <= 50 and 
                                 not val.strip().startswith(('=', '#', '!')))
            score += (reasonable_names / len(row)) * 0.2
            
            # Penalty for numeric values (less likely to be headers)
            numeric_count = sum(1 for val in row if isinstance(val, (int, float)) and pd.notna(val))
            score -= (numeric_count / len(row)) * 0.1
            
            return max(0, min(1, score))
            
        except Exception as e:
            logger.warning(f"Error scoring header row {row_idx}: {e}")
            return 0.0
    
    def _clean_column_names(self, df: pd.DataFrame) -> pd.DataFrame:
        """
        Clean and standardize column names
        
        Args:
            df: DataFrame with potentially messy column names
            
        Returns:
            DataFrame with cleaned column names
        """
        try:
            # Make a copy to avoid modifying original
            df_clean = df.copy()
            
            new_columns = []
            
            for i, col in enumerate(df.columns):
                # Convert to string and strip whitespace
                clean_name = str(col).strip()
                
                # Handle unnamed/empty columns
                if not clean_name or clean_name.lower().startswith('unnamed'):
                    clean_name = f"Column_{i+1}"
                
                # Remove common prefixes that pandas adds
                prefixes_to_remove = ['Unnamed: ', 'Column', 'Sheet1.', 'Worksheet.']
                for prefix in prefixes_to_remove:
                    if clean_name.startswith(prefix):
                        clean_name = clean_name[len(prefix):].strip()
                        if not clean_name:
                            clean_name = f"Column_{i+1}"
                
                # Basic cleaning
                clean_name = clean_name.replace('\n', ' ').replace('\r', ' ')
                clean_name = ' '.join(clean_name.split())  # Normalize whitespace
                
                # Ensure uniqueness
                original_name = clean_name
                counter = 1
                while clean_name in new_columns:
                    clean_name = f"{original_name}_{counter}"
                    counter += 1
                
                new_columns.append(clean_name)
            
            df_clean.columns = new_columns
            return df_clean
            
        except Exception as e:
            logger.warning(f"Error cleaning column names: {e}")
            return df
    
    def _remove_empty_rows_and_columns(self, df: pd.DataFrame) -> pd.DataFrame:
        """
        Remove completely empty rows and columns
        
        Args:
            df: DataFrame to clean
            
        Returns:
            DataFrame with empty rows/columns removed
        """
        try:
            if df.empty:
                return df
            
            # Remove completely empty columns
            if self.skip_empty_columns:
                df = df.dropna(axis=1, how='all')
            
            # Remove completely empty rows
            if self.skip_empty_rows:
                df = df.dropna(axis=0, how='all')
            
            return df
            
        except Exception as e:
            logger.warning(f"Error removing empty rows/columns: {e}")
            return df
    
    def _standardize_data_types(self, df: pd.DataFrame) -> pd.DataFrame:
        """
        Perform initial data type standardization
        
        Args:
            df: DataFrame to standardize
            
        Returns:
            DataFrame with standardized data types
        """
        try:
            if df.empty:
                return df
            
            df_clean = df.copy()
            
            for col in df_clean.columns:
                # Try to infer better data types
                series = df_clean[col]
                
                # Skip if all null
                if series.isnull().all():
                    continue
                
                # Try to convert to numeric if it looks numeric
                if series.dtype == 'object':
                    # Check if it could be numeric (allowing for some text)
                    non_null_series = series.dropna().astype(str)
                    if len(non_null_series) > 0:
                        # Count how many values could be numeric
                        numeric_count = 0
                        for val in non_null_series.head(100):  # Sample first 100
                            # Clean common currency symbols and separators
                            clean_val = str(val).replace('$', '').replace(',', '').replace(' ', '')
                            try:
                                float(clean_val)
                                numeric_count += 1
                            except (ValueError, TypeError):
                                continue
                        
                        # If most values are numeric, try conversion
                        if numeric_count / len(non_null_series.head(100)) > 0.8:
                            try:
                                # Clean the entire column and convert
                                cleaned_series = series.astype(str).str.replace('$', '').str.replace(',', '')
                                df_clean[col] = pd.to_numeric(cleaned_series, errors='coerce')
                            except Exception as conv_error:
                                logger.debug(f"Failed to convert column {col} to numeric: {conv_error}")
                
                # Try to parse dates
                elif series.dtype == 'object':
                    # Quick check if it looks like dates
                    sample_values = series.dropna().head(10).astype(str)
                    date_like_count = 0
                    
                    for val in sample_values:
                        if any(char in val for char in ['/', '-', ':']):
                            date_like_count += 1
                    
                    if date_like_count / len(sample_values) > 0.6:
                        try:
                            df_clean[col] = pd.to_datetime(series, errors='coerce', infer_datetime_format=True)
                        except Exception as date_error:
                            logger.debug(f"Failed to convert column {col} to datetime: {date_error}")
            
            return df_clean
            
        except Exception as e:
            logger.warning(f"Error standardizing data types: {e}")
            return df
    
    def _get_file_info(self, file_path: str) -> Dict[str, Any]:
        """
        Get basic file information
        
        Args:
            file_path: Path to file
            
        Returns:
            Dictionary with file metadata
        """
        try:
            path = Path(file_path)
            return {
                'filename': path.name,
                'file_extension': path.suffix.lower(),
                'file_size_bytes': path.stat().st_size,
                'file_size_mb': path.stat().st_size / (1024 * 1024),
                'exists': path.exists(),
                'is_file': path.is_file()
            }
        except Exception as e:
            logger.error(f"Error getting file info for {file_path}: {e}")
            return {
                'filename': str(Path(file_path).name),
                'error': str(e)
            }
    
    def _limit_dataframe_size(self, df: pd.DataFrame, sheet_name: str) -> pd.DataFrame:
        """
        Limit dataframe size to prevent memory issues
        
        Args:
            df: DataFrame to limit
            sheet_name: Name of sheet (for logging)
            
        Returns:
            Limited DataFrame
        """
        try:
            if len(df) <= self.max_rows:
                return df
            
            logger.warning(f"Sheet '{sheet_name}' has {len(df)} rows, limiting to {self.max_rows}")
            return df.head(self.max_rows)
            
        except Exception as e:
            logger.error(f"Error limiting dataframe size: {e}")
            return df