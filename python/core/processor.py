"""
Main data processor orchestrator for DataQuality BI Platform
Coordinates the entire data processing pipeline with intelligent analysis
"""

import os
import traceback
from pathlib import Path
from typing import Dict, List, Any, Optional, Tuple, Union
from datetime import datetime
import pandas as pd

from .config import Config
from .database import DatabaseManager
from ..utils.logger import get_logger
from ..analyzers import StructureAnalyzer, DataClassifier, DashboardCategorizer
from ..extractors import ExcelExtractor, CSVExtractor, BaseExtractor
from ..transformers import DataCleaner, KPICalculator, ChartGenerator

logger = get_logger(__name__)

class ProcessingResult:
    """Container for processing results with comprehensive metadata"""
    
    def __init__(self, success: bool = False, file_path: str = None):
        self.success = success
        self.file_path = file_path
        self.processing_timestamp = datetime.now().isoformat()
        self.file_id: Optional[str] = None
        self.organization_id: Optional[str] = None
        self.user_id: Optional[str] = None
        self.total_processing_time: Optional[float] = None
        
        # Processing stats
        self.datasets_created: List[str] = []
        self.kpis_calculated: List[str] = []
        self.charts_generated: List[str] = []
        self.dashboards_created: List[str] = []
        self.insights_generated: List[str] = []
        
        # Data metrics
        self.total_rows_processed: int = 0
        self.sheets_processed: int = 0
        self.categories_detected: List[str] = []
        
        # Quality metrics
        self.overall_quality_score: float = 0.0
        self.data_issues: List[str] = []
        self.recommendations: List[str] = []
        
        # Error handling
        self.error_message: Optional[str] = None
        self.warnings: List[str] = []
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert result to dictionary for JSON serialization"""
        return {
            'success': self.success,
            'file_path': self.file_path,
            'processing_timestamp': self.processing_timestamp,
            'file_id': self.file_id,
            'organization_id': self.organization_id,
            'user_id': self.user_id,
            'total_processing_time': self.total_processing_time,
            'datasets_created': self.datasets_created,
            'kpis_calculated': self.kpis_calculated,
            'charts_generated': self.charts_generated,
            'dashboards_created': self.dashboards_created,
            'insights_generated': self.insights_generated,
            'total_rows_processed': self.total_rows_processed,
            'sheets_processed': self.sheets_processed,
            'categories_detected': self.categories_detected,
            'overall_quality_score': self.overall_quality_score,
            'data_issues': self.data_issues,
            'recommendations': self.recommendations,
            'error_message': self.error_message,
            'warnings': self.warnings
        }

class DataProcessor:
    """
    Main orchestrator for intelligent data processing pipeline
    """
    
    def __init__(self, config: Optional[Config] = None):
        self.config = config or Config()
        self.db_manager = DatabaseManager(self.config)
        
        # Initialize analyzers
        self.structure_analyzer = StructureAnalyzer(self.config)
        self.data_classifier = DataClassifier(self.config)
        self.dashboard_categorizer = DashboardCategorizer(self.config)
        
        # Initialize transformers
        self.data_cleaner = DataCleaner(self.config)
        self.kpi_calculator = KPICalculator(self.config)
        self.chart_generator = ChartGenerator(self.config)
        
        # Initialize extractors registry
        self.extractors = {
            '.xlsx': ExcelExtractor(self.config),
            '.xls': ExcelExtractor(self.config),
            '.csv': CSVExtractor(self.config)
        }
    
    def process_file(self, file_path: str, org_id: str, user_id: str) -> ProcessingResult:
        """
        Main entry point for processing files
        Orchestrates the complete data processing pipeline
        """
        start_time = datetime.now()
        result = ProcessingResult(file_path=file_path)
        result.organization_id = org_id
        result.user_id = user_id
        
        try:
            logger.info(f"Starting file processing: {file_path}")
            
            # 1. Validate file
            if not self._validate_file(file_path, result):
                return result
            
            # 2. Initialize database
            if not self.db_manager.test_connection():
                result.error_message = "Database connection failed"
                logger.error(result.error_message)
                return result
            
            # 3. Register file
            filename = os.path.basename(file_path)
            result.file_id = self.db_manager.register_uploaded_file(
                file_path, filename, org_id, user_id
            )
            
            # 4. Extract and analyze data
            extraction_result = self._extract_and_analyze(file_path, result)
            if not extraction_result:
                return result
            
            # 5. Process each detected dataset
            for sheet_data in extraction_result:
                dataset_result = self._process_sheet(sheet_data, result)
                if dataset_result:
                    result.datasets_created.append(dataset_result['dataset_id'])
                    result.kpis_calculated.extend(dataset_result['kpis'])
                    result.charts_generated.extend(dataset_result['charts'])
                    result.total_rows_processed += dataset_result['rows_processed']
            
            # 6. Generate dashboards
            dashboard_results = self._generate_dashboards(result)
            result.dashboards_created.extend(dashboard_results)
            
            # 7. Generate insights
            insight_results = self._generate_insights(result)
            result.insights_generated.extend(insight_results)
            
            # 8. Calculate quality metrics
            self._calculate_quality_metrics(result)
            
            # 9. Update file status
            self.db_manager.update_file_status(
                result.file_id, 'completed', result.to_dict()
            )
            
            result.success = True
            result.total_processing_time = (datetime.now() - start_time).total_seconds()
            
            logger.info(f"File processing completed successfully: {file_path}")
            logger.info(f"Processed {result.sheets_processed} sheets, "
                       f"{result.total_rows_processed} rows, "
                       f"generated {len(result.kpis_calculated)} KPIs, "
                       f"{len(result.charts_generated)} charts")
            
            return result
            
        except Exception as e:
            result.success = False
            result.error_message = str(e)
            result.total_processing_time = (datetime.now() - start_time).total_seconds()
            
            logger.error(f"File processing failed: {file_path}")
            logger.error(f"Error: {e}")
            logger.error(f"Traceback: {traceback.format_exc()}")
            
            # Cleanup on failure
            if result.file_id:
                try:
                    self.db_manager.update_file_status(
                        result.file_id, 'failed', result.to_dict()
                    )
                    self.db_manager.cleanup_failed_processing(result.file_id)
                except Exception as cleanup_error:
                    logger.error(f"Cleanup failed: {cleanup_error}")
            
            return result
    
    def _validate_file(self, file_path: str, result: ProcessingResult) -> bool:
        """Validate file exists and is supported format"""
        try:
            path = Path(file_path)
            
            # Check file exists
            if not path.exists():
                result.error_message = f"File not found: {file_path}"
                logger.error(result.error_message)
                return False
            
            # Check file extension
            if path.suffix.lower() not in self.config.get_supported_formats():
                result.error_message = f"Unsupported file format: {path.suffix}"
                logger.error(result.error_message)
                return False
            
            # Check file size
            if not self.config.validate_file_size(path):
                result.error_message = f"File too large: {path.stat().st_size / (1024*1024):.1f}MB"
                logger.error(result.error_message)
                return False
            
            logger.info(f"File validation passed: {file_path}")
            return True
            
        except Exception as e:
            result.error_message = f"File validation error: {e}"
            logger.error(result.error_message)
            return False
    
    def _extract_and_analyze(self, file_path: str, result: ProcessingResult) -> Optional[List[Dict]]:
        """Extract data and perform initial analysis"""
        try:
            file_ext = Path(file_path).suffix.lower()
            extractor = self.extractors.get(file_ext)
            
            if not extractor:
                result.error_message = f"No extractor found for format: {file_ext}"
                return None
            
            # Extract all sheets/data
            extraction_results = extractor.extract(file_path)
            
            if not extraction_results:
                result.error_message = "No data extracted from file"
                return None
            
            analyzed_sheets = []
            
            for sheet_info in extraction_results:
                df = sheet_info['dataframe']
                sheet_name = sheet_info['sheet_name']
                
                logger.info(f"Analyzing sheet: {sheet_name} ({len(df)} rows, {len(df.columns)} columns)")
                
                # Analyze structure
                structure_analysis = self.structure_analyzer.analyze(df, sheet_name)
                
                # Classify data types
                data_classification = self.data_classifier.classify(df)
                
                # Categorize for dashboard
                categories = self.dashboard_categorizer.categorize(df, sheet_name)
                primary_category = categories[0] if categories else 'general'
                
                # Clean and validate data
                cleaned_df, quality_issues = self.data_cleaner.clean(df)
                
                analyzed_sheet = {
                    'sheet_name': sheet_name,
                    'dataframe': cleaned_df,
                    'original_dataframe': df,
                    'structure_analysis': structure_analysis,
                    'data_classification': data_classification,
                    'categories': categories,
                    'primary_category': primary_category,
                    'quality_issues': quality_issues,
                    'row_count': len(cleaned_df),
                    'column_count': len(cleaned_df.columns)
                }
                
                analyzed_sheets.append(analyzed_sheet)
                result.sheets_processed += 1
                
                if primary_category not in result.categories_detected:
                    result.categories_detected.append(primary_category)
                
                if quality_issues:
                    result.data_issues.extend(quality_issues)
            
            logger.info(f"Analysis completed: {len(analyzed_sheets)} sheets analyzed")
            return analyzed_sheets
            
        except Exception as e:
            result.error_message = f"Extraction and analysis error: {e}"
            logger.error(result.error_message)
            return None
    
    def _process_sheet(self, sheet_data: Dict, result: ProcessingResult) -> Optional[Dict]:
        """Process individual sheet data"""
        try:
            df = sheet_data['dataframe']
            sheet_name = sheet_data['sheet_name']
            category = sheet_data['primary_category']
            
            logger.info(f"Processing sheet: {sheet_name} (category: {category})")
            
            # Create dataset
            dataset_info = {
                'row_count': sheet_data['row_count'],
                'column_count': sheet_data['column_count'],
                'columns_info': sheet_data['structure_analysis']['columns_info'],
                'data_types': sheet_data['data_classification'],
                'data_quality_score': self._calculate_sheet_quality_score(sheet_data),
                'has_date_data': len(sheet_data['data_classification']['date_columns']) > 0,
                'has_numeric_data': len(sheet_data['data_classification']['numeric_columns']) > 0
            }
            
            dataset_id = self.db_manager.create_dataset(
                result.file_id, result.organization_id,
                f"Dataset {sheet_name}", category, sheet_name, dataset_info
            )
            
            # Insert row data
            rows_data = self._prepare_row_data(df, sheet_data['data_classification'])
            rows_inserted = self.db_manager.bulk_insert_rows(
                dataset_id, result.organization_id, rows_data
            )
            
            # Calculate KPIs
            kpis_created = self._calculate_kpis_for_sheet(
                dataset_id, result.organization_id, df, category
            )
            
            # Generate charts
            charts_created = self._generate_charts_for_sheet(
                dataset_id, result.organization_id, df, category
            )
            
            logger.info(f"Sheet processed: {sheet_name} - "
                       f"{rows_inserted} rows, {len(kpis_created)} KPIs, "
                       f"{len(charts_created)} charts")
            
            return {
                'dataset_id': dataset_id,
                'rows_processed': rows_inserted,
                'kpis': kpis_created,
                'charts': charts_created,
                'category': category
            }
            
        except Exception as e:
            logger.error(f"Error processing sheet {sheet_data['sheet_name']}: {e}")
            return None
    
    def _prepare_row_data(self, df: pd.DataFrame, data_classification: Dict) -> List[Dict]:
        """Prepare row data for database insertion"""
        rows_data = []
        
        numeric_cols = data_classification['numeric_columns']
        date_cols = data_classification['date_columns']
        text_cols = data_classification['text_columns']
        categorical_cols = data_classification['categorical_columns']
        
        for idx, row in df.iterrows():
            row_dict = {}
            date_value = None
            numeric_value = None
            text_value = None
            category_value = None
            
            for col, value in row.items():
                col_str = str(col)
                
                if pd.isna(value):
                    row_dict[col_str] = None
                elif col in numeric_cols:
                    numeric_val = float(value)
                    row_dict[col_str] = numeric_val
                    if numeric_value is None:
                        numeric_value = numeric_val
                elif col in date_cols:
                    if pd.notna(value):
                        try:
                            date_val = pd.to_datetime(value).date()
                            row_dict[col_str] = date_val.isoformat()
                            if date_value is None:
                                date_value = date_val
                        except:
                            row_dict[col_str] = str(value)
                            if text_value is None:
                                text_value = str(value)
                else:
                    text_val = str(value)
                    row_dict[col_str] = text_val
                    if text_value is None:
                        text_value = text_val
                    
                    # Check if this is a category column
                    if col in categorical_cols and category_value is None:
                        category_value = text_val
            
            rows_data.append({
                'data': row_dict,
                'date_value': date_value,
                'numeric_value': numeric_value,
                'text_value': text_value,
                'category_value': category_value
            })
        
        return rows_data
    
    def _calculate_kpis_for_sheet(self, dataset_id: str, org_id: str, 
                                 df: pd.DataFrame, category: str) -> List[str]:
        """Calculate KPIs for a sheet"""
        try:
            kpis_data = self.kpi_calculator.calculate_kpis(df, category)
            kpi_ids = []
            
            for kpi_data in kpis_data:
                kpi_id = self.db_manager.save_kpi(dataset_id, org_id, kpi_data)
                kpi_ids.append(kpi_id)
            
            return kpi_ids
            
        except Exception as e:
            logger.error(f"Error calculating KPIs for dataset {dataset_id}: {e}")
            return []
    
    def _generate_charts_for_sheet(self, dataset_id: str, org_id: str,
                                  df: pd.DataFrame, category: str) -> List[str]:
        """Generate charts for a sheet"""
        try:
            charts_data = self.chart_generator.generate_charts(df, category)
            chart_ids = []
            
            for chart_data in charts_data:
                chart_id = self.db_manager.save_chart_data(dataset_id, org_id, chart_data)
                chart_ids.append(chart_id)
            
            return chart_ids
            
        except Exception as e:
            logger.error(f"Error generating charts for dataset {dataset_id}: {e}")
            return []
    
    def _generate_dashboards(self, result: ProcessingResult) -> List[str]:
        """Generate dashboards based on categories detected"""
        dashboard_ids = []
        
        try:
            # Group datasets by category
            category_counts = {}
            for category in result.categories_detected:
                category_counts[category] = category_counts.get(category, 0) + 1
            
            # Create dashboard for each category
            for category, count in category_counts.items():
                dashboard_names = {
                    'ingresos': 'Dashboard de Ingresos y Ventas',
                    'costos': 'Dashboard de Costos y Gastos',
                    'operacional': 'Dashboard Operacional',
                    'recursos_humanos': 'Dashboard de Recursos Humanos',
                    'clientes': 'Dashboard de Clientes',
                    'general': 'Dashboard General'
                }
                
                dashboard_info = {
                    'type': category,
                    'name': dashboard_names.get(category, f'Dashboard {category.title()}'),
                    'description': f'Dashboard generado automáticamente para datos de {category}',
                    'layout_config': {
                        'type': category,
                        'datasets_count': count,
                        'auto_generated': True
                    },
                    'kpis_count': len([k for k in result.kpis_calculated]),  # Simplified
                    'charts_count': len([c for c in result.charts_generated]),  # Simplified
                    'priority': self.config.get_dashboard_priority(category)
                }
                
                dashboard_id = self.db_manager.create_dashboard(
                    result.file_id, result.organization_id, dashboard_info
                )
                dashboard_ids.append(dashboard_id)
                
                logger.info(f"Dashboard created: {dashboard_info['name']} (ID: {dashboard_id})")
            
            return dashboard_ids
            
        except Exception as e:
            logger.error(f"Error generating dashboards: {e}")
            return dashboard_ids
    
    def _generate_insights(self, result: ProcessingResult) -> List[str]:
        """Generate intelligent insights"""
        insight_ids = []
        
        try:
            # Volume insight
            if result.total_rows_processed > 1000:
                insight_data = {
                    'type': 'volume',
                    'title': 'Gran volumen de datos procesado',
                    'description': f'Se procesaron {result.total_rows_processed:,} registros distribuidos en '
                                  f'{result.sheets_processed} hojas de datos. Se recomienda usar filtros '
                                  f'para análisis más específicos.',
                    'severity': 'info',
                    'supporting_data': {
                        'total_rows': result.total_rows_processed,
                        'total_sheets': result.sheets_processed
                    },
                    'confidence_score': 0.9
                }
                
                insight_id = self.db_manager.save_insight(result.organization_id, insight_data)
                insight_ids.append(insight_id)
            
            # Quality insight
            if result.overall_quality_score < 80:
                insight_data = {
                    'type': 'quality',
                    'title': 'Oportunidades de mejora en calidad de datos',
                    'description': f'La calidad general de los datos es del {result.overall_quality_score:.1f}%. '
                                  f'Se detectaron {len(result.data_issues)} problemas que podrían afectar '
                                  f'la precisión de los análisis.',
                    'severity': 'warning',
                    'supporting_data': {
                        'quality_score': result.overall_quality_score,
                        'issues_count': len(result.data_issues),
                        'issues': result.data_issues[:5]  # Top 5 issues
                    },
                    'confidence_score': 0.8
                }
                
                insight_id = self.db_manager.save_insight(result.organization_id, insight_data)
                insight_ids.append(insight_id)
            
            # Category diversity insight
            if len(result.categories_detected) > 3:
                insight_data = {
                    'type': 'diversity',
                    'title': 'Diversidad de datos detectada',
                    'description': f'Se identificaron {len(result.categories_detected)} tipos diferentes de datos: '
                                  f'{", ".join(result.categories_detected)}. Esto sugiere un conjunto de datos '
                                  f'rico para análisis multidimensional.',
                    'severity': 'success',
                    'supporting_data': {
                        'categories': result.categories_detected,
                        'categories_count': len(result.categories_detected)
                    },
                    'confidence_score': 0.85
                }
                
                insight_id = self.db_manager.save_insight(result.organization_id, insight_data)
                insight_ids.append(insight_id)
            
            logger.info(f"Generated {len(insight_ids)} insights")
            return insight_ids
            
        except Exception as e:
            logger.error(f"Error generating insights: {e}")
            return insight_ids
    
    def _calculate_sheet_quality_score(self, sheet_data: Dict) -> float:
        """Calculate data quality score for a sheet"""
        try:
            structure_analysis = sheet_data['structure_analysis']
            quality_issues = sheet_data['quality_issues']
            
            # Base score
            completeness_score = structure_analysis['completeness_percentage']
            
            # Penalty for quality issues
            issues_penalty = min(20, len(quality_issues) * 2)
            
            # Bonus for good data types
            data_types_bonus = 5 if structure_analysis['has_numeric_data'] else 0
            date_bonus = 3 if structure_analysis['has_date_data'] else 0
            
            final_score = max(0, min(100, 
                completeness_score - issues_penalty + data_types_bonus + date_bonus
            ))
            
            return round(final_score, 2)
            
        except Exception as e:
            logger.error(f"Error calculating quality score: {e}")
            return 75.0  # Default score
    
    def _calculate_quality_metrics(self, result: ProcessingResult) -> None:
        """Calculate overall quality metrics"""
        try:
            # This would be calculated from individual sheet scores
            # For now, using a simplified approach
            if result.data_issues:
                base_score = 85.0
                penalty = min(25, len(result.data_issues) * 2)
                result.overall_quality_score = max(60, base_score - penalty)
            else:
                result.overall_quality_score = 95.0
            
            # Generate recommendations based on issues
            if result.data_issues:
                result.recommendations.append("Revisar y limpiar datos faltantes")
            
            if result.overall_quality_score < 80:
                result.recommendations.append("Implementar validaciones de datos")
            
            if len(result.categories_detected) == 1:
                result.recommendations.append("Considerar agregar más tipos de datos para análisis integral")
            
        except Exception as e:
            logger.error(f"Error calculating quality metrics: {e}")
            result.overall_quality_score = 75.0
    
    def get_processing_status(self, file_id: str) -> Dict:
        """Get processing status and summary for a file"""
        try:
            return self.db_manager.get_processing_summary(file_id)
        except Exception as e:
            logger.error(f"Error getting processing status for {file_id}: {e}")
            return {}