"""CSV Extractor for DataQuality BI Platform"""

import pandas as pd
import chardet
from typing import List
from .base_extractor import BaseExtractor, ExtractionResult
from ..utils.logger import get_logger

logger = get_logger(__name__)

class CSVExtractor(BaseExtractor):
    def validate_file(self, file_path: str) -> bool:
        try:
            return file_path.lower().endswith('.csv')
        except:
            return False
    
    def extract(self, file_path: str) -> List[ExtractionResult]:
        try:
            # Detect encoding
            with open(file_path, 'rb') as f:
                encoding = chardet.detect(f.read())['encoding']
            
            # Read CSV
            df = pd.read_csv(file_path, encoding=encoding)
            df = self._clean_column_names(df)
            df = self._remove_empty_rows_and_columns(df)
            df = self._standardize_data_types(df)
            
            result = self._validate_dataframe(df, "CSV_Data")
            return [result] if result.dataframe is not None else []
            
        except Exception as e:
            logger.error(f"Error extracting CSV {file_path}: {e}")
            return []