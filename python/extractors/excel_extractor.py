"""
Excel Extractor for DataQuality BI Platform
Advanced Excel file processing with intelligent sheet detection
"""

import pandas as pd
from typing import List, Dict, Any, Optional
from pathlib import Path
import warnings
warnings.filterwarnings('ignore')

from .base_extractor import BaseExtractor, ExtractionResult
from ..utils.logger import get_logger

logger = get_logger(__name__)

class ExcelExtractor(BaseExtractor):
    """
    Advanced Excel file extractor with smart sheet detection and data cleaning
    """
    
    def __init__(self, config):
        super().__init__(config)
        
        # Excel-specific settings
        self.skip_blank_sheets = True
        self.auto_detect_header = True
        self.merge_cells_handling = 'first_value'  # Options: 'first_value', 'skip', 'expand'
        
        # Sheets to typically ignore
        self.ignore_sheet_patterns = [
            'metadata', 'info', 'instructions', 'readme', 'notes',
            'config', 'settings', 'template', 'example'
        ]
    
    def validate_file(self, file_path: str) -> bool:
        """Validate Excel file can be processed"""
        try:
            path = Path(file_path)
            
            # Check file exists
            if not path.exists():
                logger.error(f"File does not exist: {file_path}")
                return False
            
            # Check file extension
            if path.suffix.lower() not in ['.xlsx', '.xls']:
                logger.error(f"Unsupported file extension: {path.suffix}")
                return False
            
            # Try to open file briefly
            try:
                pd.ExcelFile(file_path)
                return True
            except Exception as e:
                logger.error(f"Cannot open Excel file {file_path}: {e}")
                return False
                
        except Exception as e:
            logger.error(f"Error validating Excel file {file_path}: {e}")
            return False
    
    def extract(self, file_path: str) -> List[ExtractionResult]:
        """Extract data from Excel file"""
        try:
            logger.info(f"Extracting data from Excel file: {file_path}")
            
            if not self.validate_file(file_path):
                return []
            
            # Open Excel file
            excel_file = pd.ExcelFile(file_path)
            results = []
            
            logger.info(f"Found {len(excel_file.sheet_names)} sheets: {excel_file.sheet_names}")
            
            for sheet_name in excel_file.sheet_names:
                try:
                    # Skip sheets that match ignore patterns
                    if self._should_ignore_sheet(sheet_name):
                        logger.info(f"Skipping sheet '{sheet_name}' (matches ignore pattern)")
                        continue
                    
                    # Extract data from sheet
                    result = self._extract_sheet(excel_file, sheet_name)
                    
                    if result and not result.dataframe.empty:
                        results.append(result)
                        logger.info(f"Successfully extracted sheet '{sheet_name}': "
                                  f"{len(result.dataframe)} rows, {len(result.dataframe.columns)} columns")
                    else:
                        logger.warning(f"Sheet '{sheet_name}' is empty or invalid")
                        
                except Exception as e:
                    logger.error(f"Error extracting sheet '{sheet_name}': {e}")
                    continue
            
            excel_file.close()
            
            logger.info(f"Excel extraction completed: {len(results)} sheets processed")
            return results
            
        except Exception as e:
            logger.error(f"Error extracting Excel file {file_path}: {e}")
            return []
    
    def _extract_sheet(self, excel_file: pd.ExcelFile, sheet_name: str) -> Optional[ExtractionResult]:
        """Extract data from a single Excel sheet"""
        try:
            # First pass - read raw data to detect header
            df_raw = pd.read_excel(excel_file, sheet_name=sheet_name, header=None)
            
            if df_raw.empty:
                return None
            
            # Detect header row
            header_row = 0
            if self.auto_detect_header:
                header_row = self._detect_header_row(df_raw)
            
            # Second pass - read with detected header
            df = pd.read_excel(excel_file, sheet_name=sheet_name, header=header_row)
            
            # Clean and process the data
            df = self._clean_excel_data(df, sheet_name)
            
            # Validate and create result
            result = self._validate_dataframe(df, sheet_name)
            
            return result
            
        except Exception as e:
            logger.error(f"Error extracting sheet {sheet_name}: {e}")
            return None
    
    def _clean_excel_data(self, df: pd.DataFrame, sheet_name: str) -> pd.DataFrame:
        """Clean Excel-specific data issues"""
        try:
            # Remove empty rows and columns
            df = self._remove_empty_rows_and_columns(df)
            
            # Clean column names
            df = self._clean_column_names(df)
            
            # Handle merged cells (they show up as NaN in pandas)
            df = self._handle_merged_cells(df)
            
            # Limit size if needed
            df = self._limit_dataframe_size(df, sheet_name)
            
            # Standardize data types
            df = self._standardize_data_types(df)
            
            return df
            
        except Exception as e:
            logger.error(f"Error cleaning Excel data for sheet {sheet_name}: {e}")
            return df
    
    def _handle_merged_cells(self, df: pd.DataFrame) -> pd.DataFrame:
        """Handle merged cells in Excel data"""
        try:
            if self.merge_cells_handling == 'first_value':
                # Forward fill within each column to handle merged cells
                df = df.fillna(method='ffill', limit=3)  # Limit forward fill to prevent excessive propagation
            elif self.merge_cells_handling == 'skip':
                # Drop rows where all values are NaN (likely merged cell artifacts)
                df = df.dropna(how='all')
            
            return df
            
        except Exception as e:
            logger.warning(f"Error handling merged cells: {e}")
            return df
    
    def _should_ignore_sheet(self, sheet_name: str) -> bool:
        """Check if sheet should be ignored based on name patterns"""
        sheet_lower = sheet_name.lower().strip()
        
        return any(pattern in sheet_lower for pattern in self.ignore_sheet_patterns)