#!/usr/bin/env python3
"""
Data Uploader - Parsea Excel completamente y sube TODO a PostgreSQL
Este script reemplaza los archivos temporales con inserción directa a BD
"""

import pandas as pd
import numpy as np
import psycopg2
import psycopg2.extras
import argparse
import json
import os
import sys
import re
from datetime import datetime, date
from typing import Dict, List, Any, Tuple, Optional
import warnings
warnings.filterwarnings('ignore')

class PostgreSQLDataUploader:
    """Sube todos los datos parseados directamente a PostgreSQL"""
    
    def __init__(self):
        # Configuración de conexión desde variables de entorno
        self.db_config = {
            'host': os.getenv('PGHOST', 'localhost'),
            'port': os.getenv('PGPORT', '5432'),
            'database': os.getenv('PGDATABASE', 'postgres'),
            'user': os.getenv('PGUSER', 'postgres'),
            'password': os.getenv('PGPASSWORD', '')
        }
        self.conn = None
        self.cursor = None
        
        # Patrones semánticos inteligentes basados en entrenamiento
        self.semantic_patterns = {
            'revenue': r'venta|revenue|facturaci[oó]n|net[_ ]?sales|gmv|ingreso',
            'returns': r'devolu|returns|refund',
            'discounts': r'descuent',
            'sales_tax': r'impuesto|tax|iva',
            'cost_of_goods_sold': r'costo[_ ]?ventas|cogs',
            'operating_expense': r'gasto|operaci[oó]n|opex',
            'inventory_metric': r'inventario',
            'accounts_receivable_metric': r'cuentas? por cobrar|a/r|receivables',
            'accounts_payable_metric': r'cuentas? por pagar|a/p|payables',
            'headcount': r'emplead|headcount|n[oó]mina|rrhh',
            'payroll_cost': r'salari|bono|cargas sociales|payroll',
            'marketing_metric': r'ads|impresiones|clicks|leads|marketing',
            'bank_statement_metric': r'debit|credit|balance|bank',
            'period': r'periodo|mes|month|fecha|date|time|año|year'
        }
        
        # Categorías y patrones de detección mejorados
        self.dashboard_categories = {
            'ingresos': {
                'keywords': ['ingreso', 'venta', 'revenue', 'facturacion', 'cobro', 'income', 'sales', 'gmv'],
                'semantic_labels': ['revenue', 'returns', 'discounts', 'sales_tax'],
                'patterns': ['monto', 'precio', 'total', 'subtotal', 'valor', 'amount', 'price', 'netas', 'brutas']
            },
            'costos': {
                'keywords': ['costo', 'gasto', 'expense', 'cost', 'pago', 'egreso', 'compra', 'cogs'],
                'semantic_labels': ['cost_of_goods_sold', 'operating_expense', 'payroll_cost'],
                'patterns': ['costo_', 'gasto_', 'pago_', 'expense_', 'cost_']
            },
            'operacional': {
                'keywords': ['inventario', 'stock', 'producto', 'servicio', 'operacion', 'produccion'],
                'semantic_labels': ['inventory_metric', 'accounts_receivable_metric', 'accounts_payable_metric'],
                'patterns': ['cantidad', 'units', 'qty', 'stock', 'inventory']
            },
            'recursos_humanos': {
                'keywords': ['empleado', 'trabajador', 'staff', 'employee', 'nomina', 'salario', 'sueldo'],
                'semantic_labels': ['headcount', 'payroll_cost'],
                'patterns': ['nombre', 'apellido', 'rut', 'dni', 'cedula', 'cargo', 'departamento']
            },
            'marketing': {
                'keywords': ['marketing', 'ads', 'publicidad', 'campaign', 'leads', 'clicks'],
                'semantic_labels': ['marketing_metric'],
                'patterns': ['impresiones', 'clicks', 'ctr', 'cpc', 'leads', 'conversion']
            },
            'financiero': {
                'keywords': ['banco', 'bank', 'balance', 'credito', 'debito', 'extracto'],
                'semantic_labels': ['bank_statement_metric'],
                'patterns': ['balance', 'credit', 'debit', 'saldo']
            }
        }
    
    def connect(self):
        """Conectar a PostgreSQL"""
        try:
            self.conn = psycopg2.connect(**self.db_config)
            self.cursor = self.conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
            print(f"✅ Conectado a PostgreSQL: {self.db_config['host']}", file=sys.stderr)
            return True
        except Exception as e:
            print(f"❌ Error conectando a PostgreSQL: {e}", file=sys.stderr)
            return False
    
    def disconnect(self):
        """Desconectar de PostgreSQL"""
        if self.cursor:
            self.cursor.close()
        if self.conn:
            self.conn.close()
    
    def _detect_semantic_labels(self, df: pd.DataFrame) -> Dict[str, str]:
        """Detecta etiquetas semánticas para cada columna usando patterns inteligentes"""
        semantic_labels = {}
        
        for col in df.columns:
            col_name = str(col).lower()
            best_label = 'other'
            max_score = 0
            
            # Buscar en patrones semánticos
            for label, pattern in self.semantic_patterns.items():
                if re.search(pattern, col_name, re.IGNORECASE):
                    # Dar prioridad a matches más específicos
                    score = len(pattern) - pattern.count('|')  # Patterns más específicos tienen menos alternativas
                    if score > max_score:
                        max_score = score
                        best_label = label
            
            semantic_labels[str(col)] = best_label
        
        return semantic_labels
    
    def process_file(self, file_path: str, org_id: str, user_id: str) -> Dict[str, Any]:
        """Procesa archivo Excel completo y sube TODO a PostgreSQL"""
        if not self.connect():
            return {'success': False, 'error': 'No se pudo conectar a la base de datos'}
        
        try:
            result = {
                'success': True,
                'file_path': file_path,
                'organization_id': org_id,
                'user_id': user_id,
                'processing_timestamp': datetime.now().isoformat(),
                'uploaded_file_id': None,
                'datasets_created': [],
                'kpis_calculated': [],
                'charts_generated': [],
                'total_rows_inserted': 0
            }
            
            # 1. Registrar archivo subido
            file_id = self._register_uploaded_file(file_path, org_id, user_id)
            result['uploaded_file_id'] = file_id
            
            # 2. Leer y analizar todas las hojas
            xl_file = pd.ExcelFile(file_path)
            print(f"📊 Procesando {len(xl_file.sheet_names)} hojas: {xl_file.sheet_names}", file=sys.stderr)
            
            all_dashboards_detected = []
            
            for sheet_name in xl_file.sheet_names:
                print(f"\n🔍 Analizando hoja: {sheet_name}", file=sys.stderr)
                
                df = pd.read_excel(file_path, sheet_name=sheet_name)
                if df.empty:
                    print(f"⚠️ Hoja {sheet_name} está vacía, saltando...", file=sys.stderr)
                    continue
                
                # 3. Detectar categoría y analizar datos
                categories = self._detect_dashboard_categories(df, sheet_name)
                category = categories[0] if categories else 'general'
                
                print(f"🎯 Categoría detectada: {category}", file=sys.stderr)
                
                # 4. Crear dataset en BD
                dataset_id = self._create_dataset(file_id, org_id, sheet_name, category, df)
                result['datasets_created'].append(dataset_id)
                
                # 5. Subir TODOS los datos de la hoja
                rows_inserted = self._upload_sheet_data(dataset_id, org_id, df, category)
                result['total_rows_inserted'] += rows_inserted
                
                # 6. Calcular KPIs automáticamente
                kpis_created = self._calculate_and_save_kpis(dataset_id, org_id, df, category)
                result['kpis_calculated'].extend(kpis_created)
                
                # 7. Generar datos de gráficos
                charts_created = self._generate_and_save_charts(dataset_id, org_id, df, category)
                result['charts_generated'].extend(charts_created)
                
                # 8. Agregar a dashboards detectados
                all_dashboards_detected.append({
                    'type': category,
                    'dataset_id': dataset_id,
                    'sheet_name': sheet_name,
                    'rows': len(df),
                    'columns': len(df.columns)
                })
            
            # 9. Crear dashboards automáticamente
            dashboards_created = self._create_dashboards(file_id, org_id, all_dashboards_detected)
            result['dashboards_created'] = dashboards_created
            
            # 10. Generar insights inteligentes
            insights_created = self._generate_insights(org_id, result['datasets_created'])
            result['insights_generated'] = insights_created
            
            # 11. Marcar archivo como procesado
            self._mark_file_completed(file_id, result)
            
            print(f"\n✅ Procesamiento completado:", file=sys.stderr)
            print(f"   📄 Datasets: {len(result['datasets_created'])}", file=sys.stderr)
            print(f"   📊 KPIs: {len(result['kpis_calculated'])}", file=sys.stderr)
            print(f"   📈 Gráficos: {len(result['charts_generated'])}", file=sys.stderr)
            print(f"   📋 Filas totales: {result['total_rows_inserted']}", file=sys.stderr)
            
            self.conn.commit()
            return result
            
        except Exception as e:
            print(f"❌ Error procesando archivo: {e}", file=sys.stderr)
            if self.conn:
                self.conn.rollback()
            return {
                'success': False,
                'error': str(e),
                'file_path': file_path
            }
        finally:
            self.disconnect()
    
    def _register_uploaded_file(self, file_path: str, org_id: str, user_id: str) -> str:
        """Registra archivo subido en BD"""
        filename = os.path.basename(file_path)
        file_size = os.path.getsize(file_path)
        
        query = """
        INSERT INTO uploaded_files 
        (organization_id, uploaded_by, original_filename, file_path, file_size, mime_type, processing_status)
        VALUES (%s, %s, %s, %s, %s, %s, %s)
        RETURNING id
        """
        
        self.cursor.execute(query, (
            org_id, user_id, filename, file_path, file_size, 
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'processing'
        ))
        
        file_id = self.cursor.fetchone()['id']
        print(f"📄 Archivo registrado con ID: {file_id}", file=sys.stderr)
        return file_id
    
    def _detect_dashboard_categories(self, df: pd.DataFrame, sheet_name: str) -> List[str]:
        """Detecta categorías de dashboard para una hoja usando análisis semántico"""
        categories = []
        
        # Detectar etiquetas semánticas de las columnas
        semantic_labels = self._detect_semantic_labels(df)
        
        sheet_lower = sheet_name.lower()
        columns_lower = [str(col).lower() for col in df.columns]
        all_text = sheet_lower + ' ' + ' '.join(columns_lower)
        
        for category, config in self.dashboard_categories.items():
            score = 0
            
            # Buscar keywords en nombres
            for keyword in config['keywords']:
                if keyword in all_text:
                    score += 2
            
            # Buscar patrones en nombres
            for pattern in config['patterns']:
                if any(pattern in col for col in columns_lower):
                    score += 1
            
            # NUEVO: Buscar labels semánticos específicos
            if 'semantic_labels' in config:
                for semantic_label in config['semantic_labels']:
                    if semantic_label in semantic_labels.values():
                        score += 3  # Dar más peso a matches semánticos
            
            # Análisis específico por categoría
            if category == 'ingresos' and any('total' in col and pd.api.types.is_numeric_dtype(df[df.columns[i]]) 
                                            for i, col in enumerate(columns_lower) if 'total' in col):
                score += 3
            
            if score >= 3:
                categories.append(category)
        
        return categories if categories else ['general']
    
    def _create_dataset(self, file_id: str, org_id: str, sheet_name: str, category: str, df: pd.DataFrame) -> str:
        """Crea dataset en BD"""
        
        # Analizar columnas
        columns_info = {}
        numeric_columns = []
        date_columns = []
        
        for col in df.columns:
            col_info = {
                'name': str(col),
                'type': str(df[col].dtype),
                'null_count': int(df[col].isnull().sum()),
                'null_percentage': float((df[col].isnull().sum() / len(df)) * 100),
                'unique_values': int(df[col].nunique())
            }
            
            if pd.api.types.is_numeric_dtype(df[col]):
                numeric_columns.append(str(col))
                col_info['min'] = float(df[col].min()) if not df[col].isna().all() else None
                col_info['max'] = float(df[col].max()) if not df[col].isna().all() else None
                col_info['mean'] = float(df[col].mean()) if not df[col].isna().all() else None
            
            elif pd.api.types.is_datetime64_any_dtype(df[col]):
                date_columns.append(str(col))
            
            columns_info[str(col)] = col_info
        
        # Calcular score de calidad
        completeness = 100 - (sum(col['null_percentage'] for col in columns_info.values()) / len(columns_info))
        data_quality_score = min(100, completeness)
        
        # Crear schema_info con la estructura completa
        schema_info = {
            'columns': columns_info,
            'primary_key': None,
            'indexes': [],
            'constraints': [],
            'data_types': {}
        }
        
        # Agregar tipos de datos al schema
        for col in df.columns:
            col_str = str(col)
            if col in numeric_columns:
                schema_info['data_types'][col_str] = 'numeric'
            elif col in date_columns:
                schema_info['data_types'][col_str] = 'datetime'
            else:
                schema_info['data_types'][col_str] = 'text'
        
        query = """
        INSERT INTO datasets 
        (organization_id, uploaded_file_id, name, description, category, sheet_name, 
         row_count, column_count, columns_info, data_types, data_quality_score, 
         has_date_data, has_numeric_data, schema_info)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
        RETURNING id
        """
        
        data_types = {
            'numeric_columns': numeric_columns,
            'date_columns': date_columns,
            'categorical_columns': [col for col in df.columns if col not in numeric_columns and col not in date_columns]
        }
        
        self.cursor.execute(query, (
            org_id, file_id, f"Dataset {sheet_name}", f"Datos de hoja {sheet_name}", 
            category, sheet_name, len(df), len(df.columns), 
            json.dumps(columns_info), json.dumps(data_types), data_quality_score,
            len(date_columns) > 0, len(numeric_columns) > 0, json.dumps(schema_info)
        ))
        
        dataset_id = self.cursor.fetchone()['id']
        print(f"📊 Dataset creado con ID: {dataset_id} (categoría: {category})", file=sys.stderr)
        return dataset_id
    
    def _upload_sheet_data(self, dataset_id: str, org_id: str, df: pd.DataFrame, category: str) -> int:
        """Sube TODOS los datos de la hoja a dataset_rows"""
        
        rows_inserted = 0
        batch_size = 1000
        
        # Preparar datos por lotes
        for i in range(0, len(df), batch_size):
            batch_df = df.iloc[i:i + batch_size]
            batch_data = []
            
            for idx, row in batch_df.iterrows():
                # Convertir fila a JSON limpio
                row_data = {}
                date_value = None
                numeric_value = None
                text_value = None
                category_value = None
                
                for col, value in row.items():
                    col_str = str(col)
                    
                    if pd.isna(value):
                        row_data[col_str] = None
                    elif pd.api.types.is_datetime64_any_dtype(pd.Series([value])):
                        if pd.notna(value):
                            date_val = pd.to_datetime(value).date()
                            row_data[col_str] = date_val.isoformat()
                            if date_value is None:
                                date_value = date_val
                    elif pd.api.types.is_numeric_dtype(pd.Series([value])):
                        numeric_val = float(value)
                        row_data[col_str] = numeric_val
                        if numeric_value is None:
                            numeric_value = numeric_val
                    else:
                        text_val = str(value)
                        row_data[col_str] = text_val
                        if text_value is None:
                            text_value = text_val
                        
                        # Detectar valor de categoría
                        if any(keyword in col_str.lower() for keyword in ['categoria', 'category', 'tipo', 'type']):
                            category_value = text_val
                
                batch_data.append((
                    dataset_id, org_id, json.dumps(row_data), idx,
                    date_value, numeric_value, text_value, category_value
                ))
            
            # Insertar lote
            if batch_data:
                insert_query = """
                INSERT INTO dataset_rows 
                (dataset_id, organization_id, row_data, row_index, 
                 date_value, numeric_value, text_value, category_value)
                VALUES %s
                """
                psycopg2.extras.execute_values(
                    self.cursor, insert_query, batch_data, template=None, page_size=100
                )
                rows_inserted += len(batch_data)
        
        print(f"📋 Subidas {rows_inserted} filas para dataset {dataset_id}", file=sys.stderr)
        return rows_inserted
    
    def _calculate_and_save_kpis(self, dataset_id: str, org_id: str, df: pd.DataFrame, category: str) -> List[str]:
        """Calcula y guarda KPIs automáticamente usando análisis semántico inteligente"""
        kpis_created = []
        numeric_cols = [col for col in df.columns if pd.api.types.is_numeric_dtype(df[col])]
        
        if not numeric_cols:
            return kpis_created
        
        # Detectar etiquetas semánticas
        semantic_labels = self._detect_semantic_labels(df)
        
        # Organizar columnas por etiqueta semántica
        columns_by_semantic = {}
        for col, label in semantic_labels.items():
            if label not in columns_by_semantic:
                columns_by_semantic[label] = []
            if col in [str(c) for c in numeric_cols]:
                columns_by_semantic[label].append(col)
        
        # KPIS INTELIGENTES BASADOS EN PATRONES SEMÁNTICOS
        
        # === INGRESOS ===
        if 'revenue' in columns_by_semantic:
            for col in columns_by_semantic['revenue']:
                col_series = df[col].dropna()
                if not col_series.empty:
                    kpis_created.extend(self._create_revenue_kpis(dataset_id, org_id, col, col_series))
        
        # === DEVOLUCIONES ===  
        if 'returns' in columns_by_semantic:
            for col in columns_by_semantic['returns']:
                col_series = df[col].dropna()
                if not col_series.empty:
                    kpis_created.extend(self._create_returns_kpis(dataset_id, org_id, col, col_series))
        
        # === DESCUENTOS ===
        if 'discounts' in columns_by_semantic:
            for col in columns_by_semantic['discounts']:
                col_series = df[col].dropna()
                if not col_series.empty:
                    kpis_created.extend(self._create_discount_kpis(dataset_id, org_id, col, col_series))
        
        # === COSTOS ===
        cost_labels = ['cost_of_goods_sold', 'operating_expense', 'payroll_cost']
        for label in cost_labels:
            if label in columns_by_semantic:
                for col in columns_by_semantic[label]:
                    col_series = df[col].dropna()
                    if not col_series.empty:
                        kpis_created.extend(self._create_cost_kpis(dataset_id, org_id, col, col_series, label))
        
        # === MÁRGENES Y RATIOS ===
        kpis_created.extend(self._calculate_margin_kpis(dataset_id, org_id, df, columns_by_semantic))
        
        # === ANÁLISIS TEMPORAL ===
        period_cols = [col for col, label in semantic_labels.items() if label == 'period']
        if period_cols:
            kpis_created.extend(self._calculate_temporal_kpis(dataset_id, org_id, df, period_cols[0], columns_by_semantic))
        
        # === KPIS OPERACIONALES ===
        operational_labels = ['inventory_metric', 'accounts_receivable_metric', 'accounts_payable_metric']
        for label in operational_labels:
            if label in columns_by_semantic:
                for col in columns_by_semantic[label]:
                    col_series = df[col].dropna()
                    if not col_series.empty:
                        kpis_created.extend(self._create_operational_kpis(dataset_id, org_id, col, col_series, label))
        
        # === RECURSOS HUMANOS ===
        if 'headcount' in columns_by_semantic or category == 'recursos_humanos':
            kpis_created.extend(self._create_hr_kpis(dataset_id, org_id, df, columns_by_semantic))
        
        # === MARKETING ===
        if 'marketing_metric' in columns_by_semantic:
            for col in columns_by_semantic['marketing_metric']:
                col_series = df[col].dropna()
                if not col_series.empty:
                    kpis_created.extend(self._create_marketing_kpis(dataset_id, org_id, col, col_series))
        
        # === KPIS GENÉRICOS PARA COLUMNAS SIN CLASIFICAR ===
        if 'other' in columns_by_semantic:
            for col in columns_by_semantic['other'][:2]:  # Limitar a 2 columnas principales
                col_series = df[col].dropna()
                if not col_series.empty and col_series.sum() > 0:
                    kpis_created.extend(self._create_generic_kpis(dataset_id, org_id, col, col_series))
        
        elif category == 'operacional':
            inventory_cols = [col for col in numeric_cols if any(keyword in str(col).lower() 
                             for keyword in ['stock', 'inventario', 'cantidad', 'qty'])]
            
            if inventory_cols:
                main_col = inventory_cols[0]
                total_stock = float(df[main_col].sum())
                
                kpi_id = self._save_kpi(dataset_id, org_id, {
                    'name': 'Inventario Total',
                    'type': 'sum',
                    'category': 'operacional',
                    'value': total_stock,
                    'formatted': f"{total_stock:,.0f} unidades",
                    'formula': {'operation': 'sum', 'column': main_col}
                })
                kpis_created.append(kpi_id)
        
        elif category == 'clientes':
            customer_count = len(df)
            kpi_id = self._save_kpi(dataset_id, org_id, {
                'name': 'Total Clientes',
                'type': 'count',
                'category': 'clientes',
                'value': customer_count,
                'formatted': str(customer_count),
                'formula': {'operation': 'count', 'column': '*'}
            })
            kpis_created.append(kpi_id)
        
        print(f"📊 Creados {len(kpis_created)} KPIs para categoría {category}", file=sys.stderr)
        return kpis_created
    
    # === MÉTODOS AUXILIARES PARA KPIS ESPECÍFICOS ===
    
    def _create_revenue_kpis(self, dataset_id: str, org_id: str, col: str, series: pd.Series) -> List[str]:
        """Crea KPIs específicos para columnas de ingresos"""
        kpis = []
        
        total = float(series.sum())
        avg = float(series.mean())
        max_val = float(series.max())
        min_val = float(series.min())
        
        kpis_data = [
            {'name': f'Total {col}', 'type': 'sum', 'value': total, 'formatted': f"${total:,.0f}"},
            {'name': f'Promedio {col}', 'type': 'avg', 'value': avg, 'formatted': f"${avg:,.0f}"}
        ]
        
        for kpi_data in kpis_data:
            kpi_data.update({
                'category': 'ingresos',
                'formula': {'operation': kpi_data['type'], 'column': col}
            })
            kpis.append(self._save_kpi(dataset_id, org_id, kpi_data))
        
        return kpis
    
    def _create_returns_kpis(self, dataset_id: str, org_id: str, col: str, series: pd.Series) -> List[str]:
        """Crea KPIs específicos para devoluciones"""
        kpis = []
        
        total_returns = float(series.sum())
        avg_returns = float(series.mean())
        
        kpis_data = [
            {'name': f'Total Devoluciones', 'type': 'sum', 'value': total_returns, 'formatted': f"${total_returns:,.0f}"},
            {'name': f'Promedio Devoluciones', 'type': 'avg', 'value': avg_returns, 'formatted': f"${avg_returns:,.0f}"}
        ]
        
        for kpi_data in kpis_data:
            kpi_data.update({
                'category': 'ingresos',
                'formula': {'operation': kpi_data['type'], 'column': col}
            })
            kpis.append(self._save_kpi(dataset_id, org_id, kpi_data))
        
        return kpis
    
    def _create_discount_kpis(self, dataset_id: str, org_id: str, col: str, series: pd.Series) -> List[str]:
        """Crea KPIs específicos para descuentos"""
        kpis = []
        
        total_discounts = float(series.sum())
        avg_discount = float(series.mean())
        
        kpis_data = [
            {'name': f'Total Descuentos', 'type': 'sum', 'value': total_discounts, 'formatted': f"${total_discounts:,.0f}"},
            {'name': f'Descuento Promedio', 'type': 'avg', 'value': avg_discount, 'formatted': f"${avg_discount:,.0f}"}
        ]
        
        for kpi_data in kpis_data:
            kpi_data.update({
                'category': 'ingresos',
                'formula': {'operation': kpi_data['type'], 'column': col}
            })
            kpis.append(self._save_kpi(dataset_id, org_id, kpi_data))
        
        return kpis
    
    def _create_cost_kpis(self, dataset_id: str, org_id: str, col: str, series: pd.Series, label: str) -> List[str]:
        """Crea KPIs específicos para diferentes tipos de costos"""
        kpis = []
        
        total_cost = float(series.sum())
        avg_cost = float(series.mean())
        
        label_names = {
            'cost_of_goods_sold': 'COGS',
            'operating_expense': 'Gastos Operacionales',
            'payroll_cost': 'Costos de Nómina'
        }
        
        name = label_names.get(label, 'Costos')
        
        kpis_data = [
            {'name': f'Total {name}', 'type': 'sum', 'value': total_cost, 'formatted': f"${total_cost:,.0f}"},
            {'name': f'Promedio {name}', 'type': 'avg', 'value': avg_cost, 'formatted': f"${avg_cost:,.0f}"}
        ]
        
        for kpi_data in kpis_data:
            kpi_data.update({
                'category': 'costos',
                'formula': {'operation': kpi_data['type'], 'column': col}
            })
            kpis.append(self._save_kpi(dataset_id, org_id, kpi_data))
        
        return kpis
    
    def _calculate_margin_kpis(self, dataset_id: str, org_id: str, df: pd.DataFrame, columns_by_semantic: Dict) -> List[str]:
        """Calcula KPIs de márgenes cuando hay ingresos y costos"""
        kpis = []
        
        revenue_cols = columns_by_semantic.get('revenue', [])
        cost_cols = []
        for cost_label in ['cost_of_goods_sold', 'operating_expense']:
            cost_cols.extend(columns_by_semantic.get(cost_label, []))
        
        if revenue_cols and cost_cols:
            revenue_col = revenue_cols[0]
            cost_col = cost_cols[0]
            
            try:
                revenue_total = float(df[revenue_col].sum())
                cost_total = float(df[cost_col].sum())
                
                if revenue_total > 0:
                    margin = revenue_total - cost_total
                    margin_pct = (margin / revenue_total) * 100
                    
                    kpis_data = [
                        {
                            'name': 'Margen Bruto',
                            'type': 'sum',
                            'category': 'ingresos',
                            'value': margin,
                            'formatted': f"${margin:,.0f}",
                            'formula': {'operation': 'subtract', 'columns': [revenue_col, cost_col]}
                        },
                        {
                            'name': 'Margen Bruto %',
                            'type': 'percentage',
                            'category': 'ingresos',
                            'value': margin_pct,
                            'formatted': f"{margin_pct:.1f}%",
                            'formula': {'operation': 'margin_percentage', 'columns': [revenue_col, cost_col]}
                        }
                    ]
                    
                    for kpi_data in kpis_data:
                        kpis.append(self._save_kpi(dataset_id, org_id, kpi_data))
                        
            except Exception as e:
                print(f"⚠️ Error calculando márgenes: {e}", file=sys.stderr)
        
        return kpis
    
    def _calculate_temporal_kpis(self, dataset_id: str, org_id: str, df: pd.DataFrame, period_col: str, columns_by_semantic: Dict) -> List[str]:
        """Calcula KPIs de análisis temporal"""
        kpis = []
        
        # Calcular crecimiento mes a mes si hay columnas de período
        revenue_cols = columns_by_semantic.get('revenue', [])
        if revenue_cols and len(df) > 1:
            try:
                revenue_col = revenue_cols[0]
                df_sorted = df.sort_values(period_col)
                
                if len(df_sorted) >= 2:
                    latest = float(df_sorted[revenue_col].iloc[-1])
                    previous = float(df_sorted[revenue_col].iloc[-2])
                    
                    if previous != 0:
                        growth_rate = ((latest - previous) / previous) * 100
                        
                        kpi_data = {
                            'name': 'Crecimiento MoM',
                            'type': 'growth',
                            'category': 'ingresos',
                            'value': growth_rate,
                            'formatted': f"{growth_rate:+.1f}%",
                            'formula': {'operation': 'growth_rate', 'column': revenue_col, 'period': period_col}
                        }
                        kpis.append(self._save_kpi(dataset_id, org_id, kpi_data))
                        
            except Exception as e:
                print(f"⚠️ Error calculando KPIs temporales: {e}", file=sys.stderr)
        
        return kpis
    
    def _create_operational_kpis(self, dataset_id: str, org_id: str, col: str, series: pd.Series, label: str) -> List[str]:
        """Crea KPIs operacionales"""
        kpis = []
        
        total = float(series.sum())
        avg = float(series.mean())
        
        label_names = {
            'inventory_metric': 'Inventario',
            'accounts_receivable_metric': 'Cuentas por Cobrar',
            'accounts_payable_metric': 'Cuentas por Pagar'
        }
        
        name = label_names.get(label, 'Métrica Operacional')
        
        kpis_data = [
            {'name': f'Total {name}', 'type': 'sum', 'value': total, 'formatted': f"${total:,.0f}"},
            {'name': f'Promedio {name}', 'type': 'avg', 'value': avg, 'formatted': f"${avg:,.0f}"}
        ]
        
        for kpi_data in kpis_data:
            kpi_data.update({
                'category': 'operacional',
                'formula': {'operation': kpi_data['type'], 'column': col}
            })
            kpis.append(self._save_kpi(dataset_id, org_id, kpi_data))
        
        return kpis
    
    def _create_hr_kpis(self, dataset_id: str, org_id: str, df: pd.DataFrame, columns_by_semantic: Dict) -> List[str]:
        """Crea KPIs de recursos humanos"""
        kpis = []
        
        headcount = len(df)
        payroll_cols = columns_by_semantic.get('payroll_cost', [])
        
        # KPI básico de headcount
        kpi_data = {
            'name': 'Total Empleados',
            'type': 'count',
            'category': 'recursos_humanos',
            'value': headcount,
            'formatted': str(headcount),
            'formula': {'operation': 'count', 'column': '*'}
        }
        kpis.append(self._save_kpi(dataset_id, org_id, kpi_data))
        
        # KPIs de nómina
        if payroll_cols:
            try:
                payroll_col = payroll_cols[0]
                total_payroll = float(df[payroll_col].sum())
                avg_salary = total_payroll / headcount if headcount > 0 else 0
                
                kpis_data = [
                    {
                        'name': 'Total Nómina',
                        'type': 'sum',
                        'value': total_payroll,
                        'formatted': f"${total_payroll:,.0f}",
                        'formula': {'operation': 'sum', 'column': payroll_col}
                    },
                    {
                        'name': 'Salario Promedio',
                        'type': 'avg',
                        'value': avg_salary,
                        'formatted': f"${avg_salary:,.0f}",
                        'formula': {'operation': 'average_salary', 'column': payroll_col}
                    }
                ]
                
                for kpi_data in kpis_data:
                    kpi_data['category'] = 'recursos_humanos'
                    kpis.append(self._save_kpi(dataset_id, org_id, kpi_data))
                    
            except Exception as e:
                print(f"⚠️ Error calculando KPIs de RRHH: {e}", file=sys.stderr)
        
        return kpis
    
    def _create_marketing_kpis(self, dataset_id: str, org_id: str, col: str, series: pd.Series) -> List[str]:
        """Crea KPIs de marketing"""
        kpis = []
        
        total = float(series.sum())
        avg = float(series.mean())
        
        kpis_data = [
            {'name': f'Total {col}', 'type': 'sum', 'value': total, 'formatted': f"{total:,.0f}"},
            {'name': f'Promedio {col}', 'type': 'avg', 'value': avg, 'formatted': f"{avg:,.0f}"}
        ]
        
        for kpi_data in kpis_data:
            kpi_data.update({
                'category': 'marketing',
                'formula': {'operation': kpi_data['type'], 'column': col}
            })
            kpis.append(self._save_kpi(dataset_id, org_id, kpi_data))
        
        return kpis
    
    def _create_generic_kpis(self, dataset_id: str, org_id: str, col: str, series: pd.Series) -> List[str]:
        """Crea KPIs genéricos para columnas sin clasificación específica"""
        kpis = []
        
        total = float(series.sum())
        avg = float(series.mean())
        
        kpis_data = [
            {'name': f'Total {col}', 'type': 'sum', 'value': total, 'formatted': f"{total:,.0f}"},
            {'name': f'Promedio {col}', 'type': 'avg', 'value': avg, 'formatted': f"{avg:,.0f}"}
        ]
        
        for kpi_data in kpis_data:
            kpi_data.update({
                'category': 'general',
                'formula': {'operation': kpi_data['type'], 'column': col}
            })
            kpis.append(self._save_kpi(dataset_id, org_id, kpi_data))
        
        return kpis
    
    def _save_kpi(self, dataset_id: str, org_id: str, kpi_data: Dict) -> str:
        """Guarda un KPI individual"""
        query = """
        INSERT INTO calculated_kpis 
        (organization_id, dataset_id, kpi_name, kpi_type, kpi_category, 
         calculated_value, formatted_value, calculation_formula)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
        RETURNING id
        """
        
        self.cursor.execute(query, (
            org_id, dataset_id, kpi_data['name'], kpi_data['type'], 
            kpi_data['category'], kpi_data['value'], kpi_data['formatted'],
            json.dumps(kpi_data['formula'])
        ))
        
        return self.cursor.fetchone()['id']
    
    def _generate_and_save_charts(self, dataset_id: str, org_id: str, df: pd.DataFrame, category: str) -> List[str]:
        """Genera y guarda datos de gráficos usando análisis semántico inteligente"""
        charts_created = []
        
        # Detectar etiquetas semánticas
        semantic_labels = self._detect_semantic_labels(df)
        
        # Organizar columnas por etiqueta semántica
        columns_by_semantic = {}
        for col, label in semantic_labels.items():
            if label not in columns_by_semantic:
                columns_by_semantic[label] = []
            columns_by_semantic[label].append(col)
        
        # Identificar columnas numéricas y de período
        numeric_cols = [col for col in df.columns if pd.api.types.is_numeric_dtype(df[col])]
        period_cols = [col for col, label in semantic_labels.items() if label == 'period']
        
        # === GRÁFICOS TEMPORALES INTELIGENTES ===
        if period_cols and numeric_cols:
            period_col = period_cols[0]
            charts_created.extend(self._create_temporal_charts(dataset_id, org_id, df, period_col, columns_by_semantic, category))
        
        # === GRÁFICOS DE INGRESOS ===
        revenue_cols = columns_by_semantic.get('revenue', [])
        if revenue_cols:
            charts_created.extend(self._create_revenue_charts(dataset_id, org_id, df, revenue_cols, columns_by_semantic, category))
        
        # === GRÁFICOS COMPARATIVOS (Ingresos vs Costos) ===
        cost_cols = []
        for cost_label in ['cost_of_goods_sold', 'operating_expense', 'payroll_cost']:
            cost_cols.extend(columns_by_semantic.get(cost_label, []))
        
        if revenue_cols and cost_cols:
            charts_created.extend(self._create_comparison_charts(dataset_id, org_id, df, revenue_cols, cost_cols, period_cols, category))
        
        # === GRÁFICOS DE DISTRIBUCIÓN ===
        charts_created.extend(self._create_distribution_charts(dataset_id, org_id, df, columns_by_semantic, category))
        
        # === GRÁFICOS DE COMPOSICIÓN ===
        if len(numeric_cols) >= 2:
            charts_created.extend(self._create_composition_charts(dataset_id, org_id, df, numeric_cols, category))
        
        print(f"📈 Creados {len(charts_created)} gráficos para categoría {category}", file=sys.stderr)
        return charts_created
    
    # === MÉTODOS AUXILIARES PARA GRÁFICOS ESPECÍFICOS ===
    
    def _create_temporal_charts(self, dataset_id: str, org_id: str, df: pd.DataFrame, period_col: str, columns_by_semantic: Dict, category: str) -> List[str]:
        """Crea gráficos temporales inteligentes"""
        charts = []
        
        # Gráfico de evolución de ingresos
        revenue_cols = columns_by_semantic.get('revenue', [])
        if revenue_cols:
            for revenue_col in revenue_cols[:1]:  # Solo el principal
                try:
                    df_temp = df.copy()
                    
                    # Preparar datos temporales - FORMATO SHADCN/UI
                    chart_data = []
                    for _, row in df_temp.iterrows():
                        chart_data.append({
                            str(period_col).lower(): str(row[period_col]),  # Usar nombre de columna como key
                            str(revenue_col).lower().replace('_', ''): float(row[revenue_col]) if pd.notna(row[revenue_col]) else 0
                        })
                    
                    chart_id = self._save_chart(dataset_id, org_id, {
                        'type': 'line',
                        'name': f'Evolución de {revenue_col}',
                        'category': category,
                        'data': chart_data,
                        'config': {
                            'xAxis': str(period_col).lower(),
                            'yAxis': str(revenue_col).lower().replace('_', ''),
                            'dataKey': str(revenue_col).lower().replace('_', ''),
                            'color': 'var(--chart-1)',
                            'format': 'currency'
                        }
                    })
                    charts.append(chart_id)
                    
                except Exception as e:
                    print(f"⚠️ Error creando gráfico temporal de ingresos: {e}", file=sys.stderr)
        
        # Gráfico de evolución de costos
        cost_cols = []
        for cost_label in ['cost_of_goods_sold', 'operating_expense']:
            cost_cols.extend(columns_by_semantic.get(cost_label, []))
        
        if cost_cols:
            for cost_col in cost_cols[:1]:  # Solo el principal
                try:
                    chart_data = []
                    for _, row in df.iterrows():
                        chart_data.append({
                            str(period_col).lower(): str(row[period_col]),
                            str(cost_col).lower().replace('_', ''): float(row[cost_col]) if pd.notna(row[cost_col]) else 0
                        })
                    
                    chart_id = self._save_chart(dataset_id, org_id, {
                        'type': 'line',
                        'name': f'Evolución de {cost_col}',
                        'category': category,
                        'data': chart_data,
                        'config': {
                            'xAxis': 'period',
                            'yAxis': 'value',
                            'color': 'hsl(var(--chart-2))',
                            'format': 'currency'
                        }
                    })
                    charts.append(chart_id)
                    
                except Exception as e:
                    print(f"⚠️ Error creando gráfico temporal de costos: {e}", file=sys.stderr)
        
        return charts
    
    def _create_revenue_charts(self, dataset_id: str, org_id: str, df: pd.DataFrame, revenue_cols: List[str], columns_by_semantic: Dict, category: str) -> List[str]:
        """Crea gráficos específicos de ingresos"""
        charts = []
        
        # Gráfico de barras de ingresos totales
        if len(revenue_cols) > 1:
            try:
                chart_data = []
                for col in revenue_cols[:5]:  # Máximo 5 columnas
                    total = float(df[col].sum())
                    if total > 0:
                        chart_data.append({
                            'category': col.replace('_', ' ').title(),  # Cambiar 'name' por 'category'
                            col.lower().replace('_', ''): total  # Usar nombre de columna como dataKey
                        })
                
                if chart_data:
                    chart_id = self._save_chart(dataset_id, org_id, {
                        'type': 'bar',
                        'name': 'Comparación de Ingresos',
                        'category': category,
                        'data': chart_data,
                        'config': {
                            'xAxis': 'name',
                            'yAxis': 'value',
                            'color': 'hsl(var(--chart-1))',
                            'format': 'currency'
                        }
                    })
                    charts.append(chart_id)
                    
            except Exception as e:
                print(f"⚠️ Error creando gráfico de barras de ingresos: {e}", file=sys.stderr)
        
        # Gráfico de distribución por período
        period_cols = [col for col, label in self._detect_semantic_labels(df).items() if label == 'period']
        if period_cols and revenue_cols:
            try:
                period_col = period_cols[0]
                revenue_col = revenue_cols[0]
                
                chart_data = []
                for _, row in df.iterrows():
                    chart_data.append({
                        str(period_col).lower(): str(row[period_col]),
                        str(revenue_col).lower().replace('_', ''): float(row[revenue_col]) if pd.notna(row[revenue_col]) else 0
                    })
                
                chart_id = self._save_chart(dataset_id, org_id, {
                    'type': 'area',
                    'name': f'Distribución de {revenue_col}',
                    'category': category,
                    'data': chart_data,
                    'config': {
                        'xAxis': 'period',
                        'yAxis': 'value',
                        'color': 'hsl(var(--chart-3))',
                        'format': 'currency'
                    }
                })
                charts.append(chart_id)
                
            except Exception as e:
                print(f"⚠️ Error creando gráfico de área: {e}", file=sys.stderr)
        
        return charts
    
    def _create_comparison_charts(self, dataset_id: str, org_id: str, df: pd.DataFrame, revenue_cols: List[str], cost_cols: List[str], period_cols: List[str], category: str) -> List[str]:
        """Crea gráficos comparativos entre ingresos y costos"""
        charts = []
        
        if not (revenue_cols and cost_cols):
            return charts
        
        revenue_col = revenue_cols[0]
        cost_col = cost_cols[0]
        
        # Gráfico de líneas múltiples (Ingresos vs Costos)
        if period_cols:
            try:
                period_col = period_cols[0]
                chart_data = []
                
                for _, row in df.iterrows():
                    period = str(row[period_col])
                    revenue_val = float(row[revenue_col]) if pd.notna(row[revenue_col]) else 0
                    cost_val = float(row[cost_col]) if pd.notna(row[cost_col]) else 0
                    
                    chart_data.append({
                        str(period_col).lower(): period,  # Usar nombre real de columna período
                        'ingresos': revenue_val,
                        'costos': cost_val,
                        'margen': revenue_val - cost_val
                    })
                
                chart_id = self._save_chart(dataset_id, org_id, {
                    'type': 'line',
                    'name': 'Ingresos vs Costos',
                    'category': category,
                    'data': chart_data,
                    'config': {
                        'xAxis': 'period',
                        'lines': [
                            {'key': 'ingresos', 'color': 'hsl(var(--chart-1))', 'name': 'Ingresos'},
                            {'key': 'costos', 'color': 'hsl(var(--chart-2))', 'name': 'Costos'},
                            {'key': 'margen', 'color': 'hsl(var(--chart-3))', 'name': 'Margen'}
                        ],
                        'format': 'currency'
                    }
                })
                charts.append(chart_id)
                
            except Exception as e:
                print(f"⚠️ Error creando gráfico comparativo: {e}", file=sys.stderr)
        
        # Gráfico de pie (proporción ingresos vs costos)
        try:
            total_revenue = float(df[revenue_col].sum())
            total_cost = float(df[cost_col].sum())
            
            if total_revenue > 0 and total_cost > 0:
                chart_data = [
                    {
                        'category': 'Ingresos', 
                        'value': total_revenue, 
                        'fill': 'var(--color-ingresos)'
                    },
                    {
                        'category': 'Costos', 
                        'value': total_cost, 
                        'fill': 'var(--color-costos)'
                    }
                ]
                
                chart_id = self._save_chart(dataset_id, org_id, {
                    'type': 'pie',
                    'name': 'Proporción Ingresos vs Costos',
                    'category': category,
                    'data': chart_data,
                    'config': {
                        'colors': ['hsl(var(--chart-1))', 'hsl(var(--chart-2))'],
                        'format': 'currency'
                    }
                })
                charts.append(chart_id)
                
        except Exception as e:
            print(f"⚠️ Error creando gráfico de pie: {e}", file=sys.stderr)
        
        return charts
    
    def _create_distribution_charts(self, dataset_id: str, org_id: str, df: pd.DataFrame, columns_by_semantic: Dict, category: str) -> List[str]:
        """Crea gráficos de distribución"""
        charts = []
        
        # Gráfico de distribución de descuentos si existen
        discount_cols = columns_by_semantic.get('discounts', [])
        if discount_cols:
            try:
                discount_col = discount_cols[0]
                
                # Crear bins para distribución
                discount_data = df[discount_col].dropna()
                if not discount_data.empty:
                    bins = pd.cut(discount_data, bins=5)
                    distribution = bins.value_counts().sort_index()
                    
                    chart_data = []
                    for interval, count in distribution.items():
                        chart_data.append({
                            'range': f"${interval.left:,.0f} - ${interval.right:,.0f}",
                            'descuentos': int(count)  # Usar nombre específico como dataKey
                        })
                    
                    chart_id = self._save_chart(dataset_id, org_id, {
                        'type': 'bar',
                        'name': 'Distribución de Descuentos',
                        'category': category,
                        'data': chart_data,
                        'config': {
                            'xAxis': 'range',
                            'yAxis': 'count',
                            'color': 'hsl(var(--chart-4))'
                        }
                    })
                    charts.append(chart_id)
                    
            except Exception as e:
                print(f"⚠️ Error creando gráfico de distribución: {e}", file=sys.stderr)
        
        return charts
    
    def _create_composition_charts(self, dataset_id: str, org_id: str, df: pd.DataFrame, numeric_cols: List[str], category: str) -> List[str]:
        """Crea gráficos de composición"""
        charts = []
        
        # Gráfico de composición con las columnas numéricas principales
        try:
            main_cols = numeric_cols[:4]  # Máximo 4 columnas para claridad
            chart_data = []
            
            for i, col in enumerate(main_cols):
                total = float(df[col].sum())
                if total > 0:
                    chart_data.append({
                        'category': col.replace('_', ' ').title(),
                        'value': total,
                        'fill': f'var(--color-chart-{i+1})'
                    })
            
            if len(chart_data) >= 2:
                chart_id = self._save_chart(dataset_id, org_id, {
                    'type': 'pie',
                    'name': 'Composición por Categorías',
                    'category': category,
                    'data': chart_data,
                    'config': {
                        'colors': [f'hsl(var(--chart-{i+1}))' for i in range(len(chart_data))],
                        'format': 'currency'
                    }
                })
                charts.append(chart_id)
                
        except Exception as e:
            print(f"⚠️ Error creando gráfico de composición: {e}", file=sys.stderr)
        
        return charts
    
    def _save_chart(self, dataset_id: str, org_id: str, chart_data: Dict) -> str:
        """Guarda datos de un gráfico"""
        query = """
        INSERT INTO chart_data 
        (organization_id, dataset_id, chart_type, chart_name, chart_category, 
         chart_data, chart_config)
        VALUES (%s, %s, %s, %s, %s, %s, %s)
        RETURNING id
        """
        
        self.cursor.execute(query, (
            org_id, dataset_id, chart_data['type'], chart_data['name'], 
            chart_data['category'], json.dumps(chart_data['data']), 
            json.dumps(chart_data['config'])
        ))
        
        return self.cursor.fetchone()['id']
    
    def _create_dashboards(self, file_id: str, org_id: str, dashboards_detected: List[Dict]) -> List[str]:
        """Crea dashboards automáticamente"""
        dashboards_created = []
        
        # Agrupar por tipo de dashboard
        dashboard_types = {}
        for dashboard in dashboards_detected:
            dash_type = dashboard['type']
            if dash_type not in dashboard_types:
                dashboard_types[dash_type] = []
            dashboard_types[dash_type].append(dashboard)
        
        # Crear un dashboard por cada tipo detectado
        for dash_type, datasets in dashboard_types.items():
            dashboard_names = {
                'ingresos': 'Dashboard de Ingresos y Ventas',
                'costos': 'Dashboard de Costos y Gastos',
                'operacional': 'Dashboard Operacional',
                'recursos_humanos': 'Dashboard de Recursos Humanos',
                'clientes': 'Dashboard de Clientes',
                'general': 'Dashboard General'
            }
            
            query = """
            INSERT INTO generated_dashboards 
            (organization_id, uploaded_file_id, dashboard_type, dashboard_name, 
             dashboard_description, layout_config, kpis_count, charts_count, priority)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
            RETURNING id
            """
            
            name = dashboard_names.get(dash_type, f'Dashboard {dash_type.title()}')
            description = f"Dashboard generado automáticamente para datos de tipo {dash_type}"
            
            layout_config = {
                'type': dash_type,
                'datasets': [d['dataset_id'] for d in datasets],
                'sheets': [d['sheet_name'] for d in datasets]
            }
            
            priority = {'ingresos': 10, 'costos': 9, 'clientes': 8, 'operacional': 7, 'recursos_humanos': 6}.get(dash_type, 5)
            
            self.cursor.execute(query, (
                org_id, file_id, dash_type, name, description,
                json.dumps(layout_config), 0, 0, priority  # KPIs y charts se calculan después
            ))
            
            dashboard_id = self.cursor.fetchone()['id']
            dashboards_created.append(dashboard_id)
            print(f"🎯 Dashboard creado: {name} (ID: {dashboard_id})", file=sys.stderr)
        
        return dashboards_created
    
    def _generate_insights(self, org_id: str, dataset_ids: List[str]) -> List[str]:
        """Genera insights inteligentes"""
        insights_created = []
        
        # Insight básico sobre volumen de datos
        total_rows_query = """
        SELECT COUNT(*) as total_rows FROM dataset_rows 
        WHERE organization_id = %s AND dataset_id = ANY(%s::uuid[])
        """
        
        self.cursor.execute(total_rows_query, (org_id, dataset_ids))
        total_rows = self.cursor.fetchone()['total_rows']
        
        if total_rows > 1000:
            insight_id = self._save_insight(org_id, {
                'type': 'quality',
                'title': 'Gran volumen de datos detectado',
                'description': f'Se procesaron {total_rows:,} registros. Se recomienda usar filtros para análisis más específicos.',
                'severity': 'info',
                'data': {'total_rows': total_rows}
            })
            insights_created.append(insight_id)
        
        # Más insights se pueden agregar aquí
        print(f"💡 Generados {len(insights_created)} insights", file=sys.stderr)
        return insights_created
    
    def _save_insight(self, org_id: str, insight_data: Dict) -> str:
        """Guarda un insight"""
        query = """
        INSERT INTO generated_insights 
        (organization_id, insight_type, insight_title, insight_description, 
         insight_severity, supporting_data)
        VALUES (%s, %s, %s, %s, %s, %s)
        RETURNING id
        """
        
        self.cursor.execute(query, (
            org_id, insight_data['type'], insight_data['title'], 
            insight_data['description'], insight_data['severity'],
            json.dumps(insight_data.get('data', {}))
        ))
        
        return self.cursor.fetchone()['id']
    
    def _mark_file_completed(self, file_id: str, result: Dict):
        """Marca archivo como completado"""
        query = """
        UPDATE uploaded_files 
        SET processing_status = 'completed', 
            processing_result = %s,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = %s
        """
        
        self.cursor.execute(query, (json.dumps(result), file_id))


def main():
    parser = argparse.ArgumentParser(description='Sube datos parseados a PostgreSQL')
    parser.add_argument('--file', required=True, help='Ruta del archivo Excel')
    parser.add_argument('--org-id', required=True, help='ID de la organización')
    parser.add_argument('--user-id', required=True, help='ID del usuario')
    
    args = parser.parse_args()
    
    uploader = PostgreSQLDataUploader()
    result = uploader.process_file(args.file, args.org_id, args.user_id)
    
    # Output JSON para el sistema
    print(json.dumps(result, indent=2, ensure_ascii=False, default=str))

if __name__ == '__main__':
    main()