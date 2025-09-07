"""
Database manager for DataQuality BI Platform
Handles PostgreSQL connections, transactions, and data operations
"""

import psycopg2
import psycopg2.extras
import psycopg2.pool
from contextlib import contextmanager
from typing import Dict, List, Any, Optional, Tuple, Generator
import json
import uuid
from datetime import datetime
from dataclasses import asdict

from .config import Config
from ..utils.logger import get_logger

logger = get_logger(__name__)

class DatabaseManager:
    """
    Professional database manager with connection pooling and transaction management
    """
    
    def __init__(self, config: Config):
        self.config = config
        self.db_config = config.database
        self._pool: Optional[psycopg2.pool.ThreadedConnectionPool] = None
        
    def initialize_pool(self) -> None:
        """Initialize database connection pool"""
        try:
            self._pool = psycopg2.pool.ThreadedConnectionPool(
                minconn=1,
                maxconn=self.db_config.pool_size,
                host=self.db_config.host,
                port=self.db_config.port,
                database=self.db_config.database,
                user=self.db_config.user,
                password=self.db_config.password,
                cursor_factory=psycopg2.extras.RealDictCursor
            )
            logger.info(f"Database pool initialized successfully: {self.db_config.host}:{self.db_config.port}")
        except Exception as e:
            logger.error(f"Failed to initialize database pool: {e}")
            raise
    
    def close_pool(self) -> None:
        """Close database connection pool"""
        if self._pool:
            self._pool.closeall()
            logger.info("Database pool closed")
    
    @contextmanager
    def get_connection(self) -> Generator[psycopg2.extensions.connection, None, None]:
        """
        Context manager for database connections with automatic cleanup
        """
        if not self._pool:
            self.initialize_pool()
        
        connection = None
        try:
            connection = self._pool.getconn()
            yield connection
        except Exception as e:
            if connection:
                connection.rollback()
            logger.error(f"Database operation error: {e}")
            raise
        finally:
            if connection:
                self._pool.putconn(connection)
    
    @contextmanager
    def get_cursor(self) -> Generator[psycopg2.extras.RealDictCursor, None, None]:
        """
        Context manager for database cursors with automatic transaction handling
        """
        with self.get_connection() as conn:
            cursor = None
            try:
                cursor = conn.cursor()
                yield cursor
                conn.commit()
            except Exception as e:
                conn.rollback()
                logger.error(f"Database cursor error: {e}")
                raise
            finally:
                if cursor:
                    cursor.close()
    
    def test_connection(self) -> bool:
        """Test database connectivity"""
        try:
            with self.get_cursor() as cursor:
                cursor.execute("SELECT 1")
                result = cursor.fetchone()
                logger.info("Database connection test successful")
                return result[0] == 1
        except Exception as e:
            logger.error(f"Database connection test failed: {e}")
            return False
    
    # File Management Operations
    def register_uploaded_file(self, file_path: str, filename: str, org_id: str, user_id: str) -> str:
        """Register uploaded file in database"""
        try:
            file_id = str(uuid.uuid4())
            with self.get_cursor() as cursor:
                query = """
                INSERT INTO uploaded_files 
                (id, organization_id, user_id, filename, original_name, file_size, 
                 file_type, upload_path, processing_status, created_at)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                RETURNING id
                """
                
                import os
                file_size = os.path.getsize(file_path) if os.path.exists(file_path) else 0
                file_ext = os.path.splitext(filename)[1].lower()
                file_type = {
                    '.xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
                    '.xls': 'application/vnd.ms-excel',
                    '.csv': 'text/csv'
                }.get(file_ext, 'application/octet-stream')
                
                cursor.execute(query, (
                    file_id, org_id, user_id, filename, filename, file_size,
                    file_type, file_path, 'processing', datetime.now()
                ))
                
                logger.info(f"File registered: {filename} (ID: {file_id})")
                return file_id
                
        except Exception as e:
            logger.error(f"Failed to register file {filename}: {e}")
            raise
    
    def update_file_status(self, file_id: str, status: str, result: Optional[Dict] = None) -> None:
        """Update file processing status"""
        try:
            with self.get_cursor() as cursor:
                query = """
                UPDATE uploaded_files 
                SET processing_status = %s, processed_at = %s, analysis_result = %s
                WHERE id = %s
                """
                cursor.execute(query, (
                    status, 
                    datetime.now() if status in ['completed', 'failed'] else None,
                    json.dumps(result) if result else None,
                    file_id
                ))
                logger.info(f"File status updated: {file_id} -> {status}")
        except Exception as e:
            logger.error(f"Failed to update file status {file_id}: {e}")
            raise
    
    # Dataset Operations
    def create_dataset(self, file_id: str, org_id: str, name: str, category: str, 
                      sheet_name: str, df_info: Dict) -> str:
        """Create dataset record with metadata"""
        try:
            dataset_id = str(uuid.uuid4())
            with self.get_cursor() as cursor:
                query = """
                INSERT INTO datasets 
                (id, organization_id, uploaded_file_id, name, description, category,
                 sheet_name, row_count, column_count, columns_info, data_types,
                 data_quality_score, has_date_data, has_numeric_data, created_at)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                RETURNING id
                """
                
                cursor.execute(query, (
                    dataset_id, org_id, file_id, name,
                    f"Dataset generated from {sheet_name}",
                    category, sheet_name,
                    df_info['row_count'], df_info['column_count'],
                    json.dumps(df_info['columns_info']),
                    json.dumps(df_info['data_types']),
                    df_info['data_quality_score'],
                    df_info['has_date_data'], df_info['has_numeric_data'],
                    datetime.now()
                ))
                
                logger.info(f"Dataset created: {name} (ID: {dataset_id}, Category: {category})")
                return dataset_id
                
        except Exception as e:
            logger.error(f"Failed to create dataset {name}: {e}")
            raise
    
    def bulk_insert_rows(self, dataset_id: str, org_id: str, rows_data: List[Dict]) -> int:
        """Bulk insert dataset rows efficiently"""
        try:
            with self.get_cursor() as cursor:
                # Prepare batch data
                batch_data = []
                for idx, row_info in enumerate(rows_data):
                    batch_data.append((
                        str(uuid.uuid4()),  # row_id
                        dataset_id,
                        org_id,
                        json.dumps(row_info['data']),
                        idx,
                        row_info.get('date_value'),
                        row_info.get('numeric_value'),
                        row_info.get('text_value'),
                        row_info.get('category_value'),
                        datetime.now()
                    ))
                
                # Bulk insert
                query = """
                INSERT INTO dataset_rows 
                (id, dataset_id, organization_id, row_data, row_index,
                 date_value, numeric_value, text_value, category_value, created_at)
                VALUES %s
                """
                
                psycopg2.extras.execute_values(
                    cursor, query, batch_data,
                    template=None, page_size=1000
                )
                
                rows_inserted = len(batch_data)
                logger.info(f"Bulk inserted {rows_inserted} rows for dataset {dataset_id}")
                return rows_inserted
                
        except Exception as e:
            logger.error(f"Failed to bulk insert rows for dataset {dataset_id}: {e}")
            raise
    
    # KPI Operations
    def save_kpi(self, dataset_id: str, org_id: str, kpi_data: Dict) -> str:
        """Save calculated KPI"""
        try:
            kpi_id = str(uuid.uuid4())
            with self.get_cursor() as cursor:
                query = """
                INSERT INTO calculated_kpis 
                (id, organization_id, dataset_id, kpi_name, kpi_type, kpi_category,
                 calculated_value, formatted_value, calculation_formula, created_at)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                RETURNING id
                """
                
                cursor.execute(query, (
                    kpi_id, org_id, dataset_id,
                    kpi_data['name'], kpi_data['type'], kpi_data['category'],
                    kpi_data['value'], kpi_data['formatted_value'],
                    json.dumps(kpi_data['formula']),
                    datetime.now()
                ))
                
                logger.debug(f"KPI saved: {kpi_data['name']} = {kpi_data['formatted_value']}")
                return kpi_id
                
        except Exception as e:
            logger.error(f"Failed to save KPI {kpi_data.get('name', 'unknown')}: {e}")
            raise
    
    # Chart Data Operations
    def save_chart_data(self, dataset_id: str, org_id: str, chart_info: Dict) -> str:
        """Save generated chart data"""
        try:
            chart_id = str(uuid.uuid4())
            with self.get_cursor() as cursor:
                query = """
                INSERT INTO chart_data 
                (id, organization_id, dataset_id, chart_type, chart_name, chart_category,
                 chart_data, chart_config, created_at)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
                RETURNING id
                """
                
                cursor.execute(query, (
                    chart_id, org_id, dataset_id,
                    chart_info['type'], chart_info['name'], chart_info['category'],
                    json.dumps(chart_info['data']),
                    json.dumps(chart_info['config']),
                    datetime.now()
                ))
                
                logger.debug(f"Chart data saved: {chart_info['name']} ({chart_info['type']})")
                return chart_id
                
        except Exception as e:
            logger.error(f"Failed to save chart data {chart_info.get('name', 'unknown')}: {e}")
            raise
    
    # Dashboard Operations
    def create_dashboard(self, file_id: str, org_id: str, dashboard_info: Dict) -> str:
        """Create generated dashboard"""
        try:
            dashboard_id = str(uuid.uuid4())
            with self.get_cursor() as cursor:
                query = """
                INSERT INTO generated_dashboards 
                (id, organization_id, uploaded_file_id, dashboard_type, dashboard_name,
                 dashboard_description, layout_config, kpis_count, charts_count, 
                 priority, created_at)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                RETURNING id
                """
                
                cursor.execute(query, (
                    dashboard_id, org_id, file_id,
                    dashboard_info['type'], dashboard_info['name'],
                    dashboard_info['description'],
                    json.dumps(dashboard_info['layout_config']),
                    dashboard_info.get('kpis_count', 0),
                    dashboard_info.get('charts_count', 0),
                    dashboard_info.get('priority', 5),
                    datetime.now()
                ))
                
                logger.info(f"Dashboard created: {dashboard_info['name']} (ID: {dashboard_id})")
                return dashboard_id
                
        except Exception as e:
            logger.error(f"Failed to create dashboard {dashboard_info.get('name', 'unknown')}: {e}")
            raise
    
    # Insight Operations
    def save_insight(self, org_id: str, insight_data: Dict) -> str:
        """Save generated insight"""
        try:
            insight_id = str(uuid.uuid4())
            with self.get_cursor() as cursor:
                query = """
                INSERT INTO generated_insights 
                (id, organization_id, insight_type, insight_title, insight_description,
                 insight_severity, supporting_data, confidence_score, created_at)
                VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
                RETURNING id
                """
                
                cursor.execute(query, (
                    insight_id, org_id,
                    insight_data['type'], insight_data['title'],
                    insight_data['description'], insight_data['severity'],
                    json.dumps(insight_data.get('supporting_data', {})),
                    insight_data.get('confidence_score', 0.0),
                    datetime.now()
                ))
                
                logger.debug(f"Insight saved: {insight_data['title']}")
                return insight_id
                
        except Exception as e:
            logger.error(f"Failed to save insight {insight_data.get('title', 'unknown')}: {e}")
            raise
    
    # Query Operations
    def get_dataset_stats(self, org_id: str) -> Dict:
        """Get organization dataset statistics"""
        try:
            with self.get_cursor() as cursor:
                query = """
                SELECT 
                    COUNT(DISTINCT d.id) as total_datasets,
                    COUNT(DISTINCT d.category) as unique_categories,
                    SUM(d.row_count) as total_rows,
                    AVG(d.data_quality_score) as avg_quality_score,
                    COUNT(DISTINCT ck.id) as total_kpis,
                    COUNT(DISTINCT cd.id) as total_charts
                FROM datasets d
                LEFT JOIN calculated_kpis ck ON d.id = ck.dataset_id
                LEFT JOIN chart_data cd ON d.id = cd.dataset_id
                WHERE d.organization_id = %s
                """
                
                cursor.execute(query, (org_id,))
                result = cursor.fetchone()
                
                return dict(result) if result else {}
                
        except Exception as e:
            logger.error(f"Failed to get dataset stats for org {org_id}: {e}")
            return {}
    
    def get_processing_summary(self, file_id: str) -> Dict:
        """Get complete processing summary for a file"""
        try:
            with self.get_cursor() as cursor:
                # Get file info
                cursor.execute(
                    "SELECT * FROM uploaded_files WHERE id = %s",
                    (file_id,)
                )
                file_info = dict(cursor.fetchone()) if cursor.rowcount > 0 else {}
                
                # Get datasets
                cursor.execute(
                    "SELECT * FROM datasets WHERE uploaded_file_id = %s",
                    (file_id,)
                )
                datasets = [dict(row) for row in cursor.fetchall()]
                
                # Get KPIs count
                cursor.execute("""
                    SELECT COUNT(*) as kpi_count FROM calculated_kpis 
                    WHERE dataset_id IN (
                        SELECT id FROM datasets WHERE uploaded_file_id = %s
                    )
                """, (file_id,))
                kpi_count = cursor.fetchone()['kpi_count']
                
                # Get charts count
                cursor.execute("""
                    SELECT COUNT(*) as chart_count FROM chart_data 
                    WHERE dataset_id IN (
                        SELECT id FROM datasets WHERE uploaded_file_id = %s
                    )
                """, (file_id,))
                chart_count = cursor.fetchone()['chart_count']
                
                return {
                    'file_info': file_info,
                    'datasets': datasets,
                    'kpi_count': kpi_count,
                    'chart_count': chart_count
                }
                
        except Exception as e:
            logger.error(f"Failed to get processing summary for file {file_id}: {e}")
            return {}
    
    def cleanup_failed_processing(self, file_id: str) -> None:
        """Cleanup data from failed processing"""
        try:
            with self.get_cursor() as cursor:
                # Get dataset IDs first
                cursor.execute(
                    "SELECT id FROM datasets WHERE uploaded_file_id = %s",
                    (file_id,)
                )
                dataset_ids = [row['id'] for row in cursor.fetchall()]
                
                if dataset_ids:
                    # Delete in reverse dependency order
                    cursor.execute(
                        "DELETE FROM dataset_rows WHERE dataset_id = ANY(%s)",
                        (dataset_ids,)
                    )
                    cursor.execute(
                        "DELETE FROM calculated_kpis WHERE dataset_id = ANY(%s)",
                        (dataset_ids,)
                    )
                    cursor.execute(
                        "DELETE FROM chart_data WHERE dataset_id = ANY(%s)",
                        (dataset_ids,)
                    )
                    cursor.execute(
                        "DELETE FROM datasets WHERE uploaded_file_id = %s",
                        (file_id,)
                    )
                
                # Delete dashboards and insights
                cursor.execute(
                    "DELETE FROM generated_dashboards WHERE uploaded_file_id = %s",
                    (file_id,)
                )
                
                logger.info(f"Cleaned up failed processing data for file {file_id}")
                
        except Exception as e:
            logger.error(f"Failed to cleanup processing data for file {file_id}: {e}")
            raise