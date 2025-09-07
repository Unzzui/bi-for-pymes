"""
Configuration management for DataQuality BI Platform
Handles environment variables, database settings, and processing parameters
"""

import os
from typing import Dict, Optional, Union
from dataclasses import dataclass
from pathlib import Path

@dataclass
class DatabaseConfig:
    """Database configuration settings"""
    host: str
    port: int
    database: str
    user: str
    password: str
    pool_size: int = 10
    max_overflow: int = 20
    
    @classmethod
    def from_env(cls) -> 'DatabaseConfig':
        """Create database config from environment variables"""
        return cls(
            host=os.getenv('PGHOST', 'localhost'),
            port=int(os.getenv('PGPORT', '5432')),
            database=os.getenv('PGDATABASE', 'postgres'),
            user=os.getenv('PGUSER', 'postgres'),
            password=os.getenv('PGPASSWORD', ''),
            pool_size=int(os.getenv('DB_POOL_SIZE', '10')),
            max_overflow=int(os.getenv('DB_MAX_OVERFLOW', '20'))
        )

@dataclass
class ProcessingConfig:
    """Data processing configuration"""
    batch_size: int = 1000
    max_file_size_mb: int = 100
    supported_formats: tuple = ('.xlsx', '.xls', '.csv')
    auto_detect_encoding: bool = True
    default_encoding: str = 'utf-8'
    data_quality_threshold: float = 75.0
    kpi_precision: int = 2
    chart_max_categories: int = 20
    insight_min_confidence: float = 0.7
    
    @classmethod
    def from_env(cls) -> 'ProcessingConfig':
        """Create processing config from environment variables"""
        return cls(
            batch_size=int(os.getenv('PROCESSING_BATCH_SIZE', '1000')),
            max_file_size_mb=int(os.getenv('MAX_FILE_SIZE_MB', '100')),
            data_quality_threshold=float(os.getenv('DATA_QUALITY_THRESHOLD', '75.0')),
            kpi_precision=int(os.getenv('KPI_PRECISION', '2')),
            chart_max_categories=int(os.getenv('CHART_MAX_CATEGORIES', '20')),
            insight_min_confidence=float(os.getenv('INSIGHT_MIN_CONFIDENCE', '0.7'))
        )

@dataclass
class LoggingConfig:
    """Logging configuration"""
    level: str = 'INFO'
    format: str = '%(asctime)s - %(name)s - %(levelname)s - %(message)s'
    file_path: Optional[str] = None
    max_bytes: int = 10485760  # 10MB
    backup_count: int = 5
    
    @classmethod
    def from_env(cls) -> 'LoggingConfig':
        """Create logging config from environment variables"""
        return cls(
            level=os.getenv('LOG_LEVEL', 'INFO'),
            file_path=os.getenv('LOG_FILE_PATH'),
            max_bytes=int(os.getenv('LOG_MAX_BYTES', '10485760')),
            backup_count=int(os.getenv('LOG_BACKUP_COUNT', '5'))
        )

class Config:
    """Main configuration class for the DataQuality BI Platform"""
    
    def __init__(self):
        self.database = DatabaseConfig.from_env()
        self.processing = ProcessingConfig.from_env()
        self.logging = LoggingConfig.from_env()
        
        # Dashboard categories and their detection patterns
        self.dashboard_categories = {
            'ingresos': {
                'keywords': [
                    'ingreso', 'ingresos', 'venta', 'ventas', 'revenue', 'sales',
                    'facturacion', 'facturación', 'cobro', 'cobros', 'income',
                    'comision', 'comisiones', 'ganancia', 'ganancias'
                ],
                'patterns': [
                    'monto', 'precio', 'total', 'subtotal', 'valor', 'amount',
                    'price', 'revenue', 'income', 'earning', 'profit'
                ],
                'numeric_indicators': [
                    'total_', 'monto_', 'precio_', 'valor_', 'ingreso_',
                    'venta_', 'revenue_', 'sales_', 'income_'
                ],
                'priority': 10
            },
            'costos': {
                'keywords': [
                    'costo', 'costos', 'gasto', 'gastos', 'expense', 'expenses',
                    'cost', 'costs', 'pago', 'pagos', 'egreso', 'egresos',
                    'compra', 'compras', 'inversion', 'inversión'
                ],
                'patterns': [
                    'costo_', 'gasto_', 'pago_', 'expense_', 'cost_',
                    'compra_', 'inversion_', 'egreso_'
                ],
                'numeric_indicators': [
                    'costo_', 'gasto_', 'pago_', 'cost_', 'expense_',
                    'compra_', 'inversion_', 'egreso_'
                ],
                'priority': 9
            },
            'operacional': {
                'keywords': [
                    'inventario', 'stock', 'producto', 'productos', 'servicio',
                    'servicios', 'operacion', 'operaciones', 'produccion',
                    'producción', 'manufacturing', 'inventory', 'operations'
                ],
                'patterns': [
                    'cantidad', 'qty', 'quantity', 'units', 'unidades',
                    'stock', 'inventory', 'disponible', 'available'
                ],
                'numeric_indicators': [
                    'cantidad_', 'qty_', 'stock_', 'inventory_',
                    'unidades_', 'disponible_', 'produced_', 'manufactured_'
                ],
                'priority': 7
            },
            'recursos_humanos': {
                'keywords': [
                    'empleado', 'empleados', 'trabajador', 'trabajadores',
                    'staff', 'employee', 'employees', 'nomina', 'nómina',
                    'salario', 'salarios', 'sueldo', 'sueldos', 'hr',
                    'human', 'resources', 'personal', 'rrhh'
                ],
                'patterns': [
                    'nombre', 'apellido', 'rut', 'dni', 'cedula', 'cédula',
                    'cargo', 'position', 'departamento', 'department',
                    'salario', 'salary', 'sueldo'
                ],
                'numeric_indicators': [
                    'salario_', 'sueldo_', 'salary_', 'wage_',
                    'bonus_', 'bono_', 'overtime_', 'horas_extra'
                ],
                'priority': 6
            },
            'clientes': {
                'keywords': [
                    'cliente', 'clientes', 'customer', 'customers',
                    'contacto', 'contactos', 'lead', 'leads',
                    'prospecto', 'prospectos', 'client', 'clients'
                ],
                'patterns': [
                    'email', 'telefono', 'teléfono', 'phone', 'direccion',
                    'dirección', 'address', 'empresa', 'company',
                    'nombre', 'name', 'contact'
                ],
                'numeric_indicators': [
                    'compras_', 'purchases_', 'orders_', 'pedidos_',
                    'valor_cliente', 'customer_value', 'lifetime_value'
                ],
                'priority': 8
            }
        }
        
        # KPI calculation definitions
        self.kpi_definitions = {
            'ingresos': [
                {
                    'name': 'Total de Ingresos',
                    'type': 'sum',
                    'operation': 'sum',
                    'format': 'currency',
                    'description': 'Suma total de todos los ingresos'
                },
                {
                    'name': 'Ingreso Promedio',
                    'type': 'avg',
                    'operation': 'mean',
                    'format': 'currency',
                    'description': 'Promedio de ingresos por registro'
                },
                {
                    'name': 'Máximo Ingreso',
                    'type': 'max',
                    'operation': 'max',
                    'format': 'currency',
                    'description': 'Mayor ingreso registrado'
                }
            ],
            'costos': [
                {
                    'name': 'Total de Costos',
                    'type': 'sum',
                    'operation': 'sum',
                    'format': 'currency',
                    'description': 'Suma total de todos los costos'
                },
                {
                    'name': 'Costo Promedio',
                    'type': 'avg',
                    'operation': 'mean',
                    'format': 'currency',
                    'description': 'Promedio de costos por registro'
                }
            ],
            'operacional': [
                {
                    'name': 'Inventario Total',
                    'type': 'sum',
                    'operation': 'sum',
                    'format': 'units',
                    'description': 'Total de unidades en inventario'
                },
                {
                    'name': 'Promedio por Producto',
                    'type': 'avg',
                    'operation': 'mean',
                    'format': 'units',
                    'description': 'Promedio de unidades por producto'
                }
            ],
            'recursos_humanos': [
                {
                    'name': 'Total Empleados',
                    'type': 'count',
                    'operation': 'count',
                    'format': 'count',
                    'description': 'Número total de empleados'
                },
                {
                    'name': 'Salario Promedio',
                    'type': 'avg',
                    'operation': 'mean',
                    'format': 'currency',
                    'description': 'Salario promedio de los empleados'
                }
            ],
            'clientes': [
                {
                    'name': 'Total Clientes',
                    'type': 'count',
                    'operation': 'count',
                    'format': 'count',
                    'description': 'Número total de clientes'
                },
                {
                    'name': 'Valor Promedio Cliente',
                    'type': 'avg',
                    'operation': 'mean',
                    'format': 'currency',
                    'description': 'Valor promedio por cliente'
                }
            ]
        }
        
        # Chart configurations
        self.chart_configs = {
            'ingresos': [
                {
                    'type': 'line',
                    'name': 'Evolución de Ingresos',
                    'description': 'Tendencia temporal de ingresos',
                    'requires': ['date', 'numeric'],
                    'group_by': 'month'
                },
                {
                    'type': 'bar',
                    'name': 'Ingresos por Categoría',
                    'description': 'Distribución de ingresos por categoría',
                    'requires': ['category', 'numeric'],
                    'limit': 10
                }
            ],
            'costos': [
                {
                    'type': 'pie',
                    'name': 'Distribución de Costos',
                    'description': 'Proporción de costos por categoría',
                    'requires': ['category', 'numeric'],
                    'limit': 8
                },
                {
                    'type': 'line',
                    'name': 'Evolución de Costos',
                    'description': 'Tendencia temporal de costos',
                    'requires': ['date', 'numeric'],
                    'group_by': 'month'
                }
            ],
            'operacional': [
                {
                    'type': 'bar',
                    'name': 'Stock por Producto',
                    'description': 'Inventario disponible por producto',
                    'requires': ['category', 'numeric'],
                    'limit': 15
                }
            ],
            'recursos_humanos': [
                {
                    'type': 'bar',
                    'name': 'Empleados por Departamento',
                    'description': 'Distribución de personal por área',
                    'requires': ['category', 'count'],
                    'limit': 12
                },
                {
                    'type': 'bar',
                    'name': 'Salarios por Departamento',
                    'description': 'Comparación salarial por departamento',
                    'requires': ['category', 'numeric'],
                    'limit': 12
                }
            ],
            'clientes': [
                {
                    'type': 'bar',
                    'name': 'Clientes por Región',
                    'description': 'Distribución geográfica de clientes',
                    'requires': ['category', 'count'],
                    'limit': 10
                }
            ]
        }
    
    def get_dashboard_priority(self, category: str) -> int:
        """Get priority for dashboard category"""
        return self.dashboard_categories.get(category, {}).get('priority', 5)
    
    def get_supported_formats(self) -> tuple:
        """Get supported file formats"""
        return self.processing.supported_formats
    
    def validate_file_size(self, file_path: Union[str, Path]) -> bool:
        """Validate file size against configured limits"""
        file_size_mb = Path(file_path).stat().st_size / (1024 * 1024)
        return file_size_mb <= self.processing.max_file_size_mb
    
    def get_database_url(self) -> str:
        """Generate database URL for SQLAlchemy"""
        return (f"postgresql://{self.database.user}:{self.database.password}@"
                f"{self.database.host}:{self.database.port}/{self.database.database}")