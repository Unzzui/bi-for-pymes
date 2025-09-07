import { 
  DataQualityScore, 
  DataQualityMetric, 
  QualityStatus, 
  TrendDirection 
} from '@/types';

// Dashboard Metrics Mock Data
export interface DashboardMetric {
  id: string;
  title: string;
  value: string | number;
  change: string;
  changeType: 'positive' | 'negative' | 'neutral';
  description: string;
  icon?: string;
  trend?: TrendDirection;
}

export interface ActivityItem {
  id: string;
  type: 'alert' | 'success' | 'warning' | 'info' | 'error';
  title: string;
  message: string;
  time: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  source?: string;
  userId?: string;
  userName?: string;
}

export interface DataSource {
  id: string;
  name: string;
  type: 'database' | 'api' | 'file' | 'stream';
  status: 'connected' | 'disconnected' | 'error' | 'syncing';
  quality: number;
  qualityStatus: QualityStatus;
  lastSync: string;
  recordCount: number;
  errorCount: number;
  issues: string[];
}

export interface ChartDataPoint {
  date: string;
  value: number;
  category?: string;
  label?: string;
}

// Importar datos súper realistas de PYMEs chilenas
import { 
  pomeMetricsRealistas, 
  productosTopVentas, 
  clientesTop, 
  costosOperacionales,
  flujoCajaDetallado,
  ventasDetalladas,
  generarDatosVentas90Dias,
  ventasPorCategoria,
  rendimientoVendedores,
  resumenEjecutivo,
  datosGraficos
} from './chile-pyme-data';

// Mock Dashboard Metrics - Métricas súper realistas para PYMEs chilenas
export const mockDashboardMetrics: DashboardMetric[] = [
  {
    id: 'facturacion-mensual',
    title: 'Facturación Mensual',
    value: '$247.650.000',
    change: '+12.8%',
    changeType: 'positive',
    description: 'Facturación total del mes incluyendo IVA',
    trend: 'up'
  },
  {
    id: 'flujo-caja-neto',
    title: 'Flujo de Caja Neto',
    value: '$82.340.000',
    change: '+8.2%',
    changeType: 'positive',
    description: 'Proyección de flujo de caja neto próximos 30 días',
    trend: 'up'
  },
  {
    id: 'margen-neto-real',
    title: 'Margen Neto Real',
    value: '18.6%',
    change: '-1.2%',
    changeType: 'negative',
    description: 'Margen neto después de todos los costos operacionales',
    trend: 'down'
  },
  {
    id: 'rotacion-inventario',
    title: 'Rotación Inventario',
    value: '4.2x',
    change: '+0.8x',
    changeType: 'positive',
    description: 'Veces que rota el inventario completo por año',
    trend: 'up'
  },
  {
    id: 'ticket-promedio-real',
    title: 'Ticket Promedio',
    value: '$156.780',
    change: '+5.4%',
    changeType: 'positive',
    description: 'Valor promedio de cada venta realizada',
    trend: 'up'
  },
  {
    id: 'clientes-recurrentes',
    title: 'Clientes Recurrentes',
    value: '73.2%',
    change: '+4.1%',
    changeType: 'positive',
    description: 'Porcentaje de clientes con más de 3 compras en 6 meses',
    trend: 'up'
  },
  {
    id: 'productos-vendidos',
    title: 'Productos Vendidos',
    value: '2.847',
    change: '+15.3%',
    changeType: 'positive',
    description: 'Cantidad de productos vendidos en el mes',
    trend: 'up'
  },
  {
    id: 'cobranzas-pendientes',
    title: 'Cobranzas Pendientes',
    value: '$89.230.000',
    change: '-18.6%',
    changeType: 'positive',
    description: 'Monto total de facturas por cobrar vencidas',
    trend: 'down'
  }
];

// Mock Data Quality Scores by Dimension - Métricas empresariales
export const mockDataQualityScores: DataQualityScore[] = [
  {
    metric: 'completeness',
    value: 89,
    threshold: 85,
    status: 'good',
    trend: 'up',
    lastUpdated: new Date().toISOString()
  },
  {
    metric: 'accuracy',
    value: 94,
    threshold: 90,
    status: 'excellent',
    trend: 'up',
    lastUpdated: new Date().toISOString()
  },
  {
    metric: 'consistency',
    value: 87,
    threshold: 85,
    status: 'good',
    trend: 'stable',
    lastUpdated: new Date().toISOString()
  },
  {
    metric: 'timeliness',
    value: 91,
    threshold: 88,
    status: 'good',
    trend: 'up',
    lastUpdated: new Date().toISOString()
  },
  {
    metric: 'validity',
    value: 96,
    threshold: 92,
    status: 'excellent',
    trend: 'stable',
    lastUpdated: new Date().toISOString()
  },
  {
    metric: 'uniqueness',
    value: 82,
    threshold: 80,
    status: 'good',
    trend: 'down',
    lastUpdated: new Date().toISOString()
  }
];

// Mock Recent Activity - Actividades empresariales reales
export const mockRecentActivity: ActivityItem[] = [
  {
    id: '1',
    type: 'success',
    title: 'Venta de Alto Valor Cerrada',
    message: 'Venta por $2.450.000 CLP cerrada exitosamente con cliente empresarial',
    time: 'hace 15 minutos',
    severity: 'low',
    source: 'Sistema de Ventas',
    userId: 'user1',
    userName: 'Carlos Morales'
  },
  {
    id: '2',
    type: 'warning',
    title: 'Stock Bajo Detectado',
    message: 'Producto "Smartphone Galaxy A54" con solo 12 unidades en inventario',
    time: 'hace 45 minutos',
    severity: 'medium',
    source: 'Gestión de Inventario',
    userId: 'system',
    userName: 'Sistema'
  },
  {
    id: '3',
    type: 'info',
    title: 'Nuevo Cliente Registrado',
    message: 'Cliente empresarial "Constructora Valle Norte" agregado al sistema',
    time: 'hace 1 hora',
    severity: 'low',
    source: 'CRM',
    userId: 'user2',
    userName: 'María González'
  },
  {
    id: '4',
    type: 'success',
    title: 'Meta Mensual Alcanzada',
    message: 'Meta de ventas mensuales superada en un 108% - $184.2M CLP',
    time: 'hace 2 horas',
    severity: 'low',
    source: 'Dashboard Comercial',
    userId: 'system',
    userName: 'Sistema'
  },
  {
    id: '5',
    type: 'alert',
    title: 'Margen Bajo en Producto',
    message: 'Producto "Laptop HP Pavilion" con margen de solo 8.2% - revisar precios',
    time: 'hace 3 horas',
    severity: 'high',
    source: 'Control de Márgenes',
    userId: 'user3',
    userName: 'Roberto Silva'
  },
  {
    id: '6',
    type: 'info',
    title: 'Pago Recibido',
    message: 'Pago de $890.000 CLP recibido de cliente "Comercial San Pedro"',
    time: 'hace 4 horas',
    severity: 'low',
    source: 'Sistema Contable',
    userId: 'system',
    userName: 'Sistema'
  }
];

// Mock Data Sources - Fuentes de datos empresariales reales
export const mockDataSources: DataSource[] = [
  {
    id: 'ds-1',
    name: 'Sistema ERP Principal',
    type: 'database',
    status: 'connected',
    quality: 94,
    qualityStatus: 'excellent',
    lastSync: 'hace 5 minutos',
    recordCount: 1280000,
    errorCount: 18,
    issues: ['Algunos códigos de producto duplicados']
  },
  {
    id: 'ds-2',
    name: 'Base de Datos de Ventas',
    type: 'database',
    status: 'connected',
    quality: 89,
    qualityStatus: 'good',
    lastSync: 'hace 2 minutos',
    recordCount: 2850000,
    errorCount: 67,
    issues: ['Información de descuentos incompleta', 'Fechas de vencimiento faltantes']
  },
  {
    id: 'ds-3',
    name: 'Inventario y Stock',
    type: 'database',
    status: 'connected',
    quality: 92,
    qualityStatus: 'excellent',
    lastSync: 'hace 8 minutos',
    recordCount: 450000,
    errorCount: 23,
    issues: ['Ubicaciones de almacén sin definir']
  },
  {
    id: 'ds-4',
    name: 'Sistema Contable',
    type: 'api',
    status: 'connected',
    quality: 87,
    qualityStatus: 'good',
    lastSync: 'hace 12 minutos',
    recordCount: 890000,
    errorCount: 45,
    issues: ['Centros de costo sin asignar', 'Cuentas contables duplicadas']
  },
  {
    id: 'ds-5',
    name: 'CRM Clientes',
    type: 'api',
    status: 'syncing',
    quality: 76,
    qualityStatus: 'fair',
    lastSync: 'hace 25 minutos',
    recordCount: 125000,
    errorCount: 156,
    issues: ['Contactos sin teléfono', 'Direcciones incompletas', 'RUT duplicados']
  },
  {
    id: 'ds-6',
    name: 'Plataforma E-commerce',
    type: 'api',
    status: 'connected',
    quality: 91,
    qualityStatus: 'excellent',
    lastSync: 'hace 3 minutos',
    recordCount: 680000,
    errorCount: 12,
    issues: ['Categorías de productos sin definir']
  },
  {
    id: 'ds-7',
    name: 'Sistema de Pagos',
    type: 'api',
    status: 'connected',
    quality: 96,
    qualityStatus: 'excellent',
    lastSync: 'hace 1 minuto',
    recordCount: 340000,
    errorCount: 4,
    issues: ['Transacciones pendientes sin estado']
  },
  {
    id: 'ds-8',
    name: 'Hojas Excel Importadas',
    type: 'file',
    status: 'connected',
    quality: 68,
    qualityStatus: 'poor',
    lastSync: 'hace 45 minutos',
    recordCount: 89000,
    errorCount: 234,
    issues: ['Formato de fechas inconsistente', 'Valores monetarios con caracteres especiales', 'Celdas vacías en campos requeridos']
  }
];

// Generate time series data for charts
export const generateTimeSeriesData = (
  days: number = 30,
  baseValue: number = 85,
  variance: number = 10
): ChartDataPoint[] => {
  const data: ChartDataPoint[] = [];
  const now = new Date();
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    
    // Add some randomness but keep trending upward slightly
    const trend = (days - i) * 0.1; // Small upward trend
    const randomVariance = (Math.random() - 0.5) * variance;
    const value = Math.max(0, Math.min(100, baseValue + trend + randomVariance));
    
    data.push({
      date: date.toISOString().split('T')[0],
      value: Math.round(value * 10) / 10,
      label: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    });
  }
  
  return data;
};

// Mock chart data - Datos súper realistas para gráficos
export const mockChartData = {
  // Tendencia de ventas últimos 90 días
  qualityTrend: generarDatosVentas90Dias().map(dia => ({
    date: dia.fecha,
    value: Math.round(dia.ventas / 1000000), // Convertir a millones para el gráfico
    label: dia.label
  })),
  
  // Productos más vendidos
  recordsProcessed: productosTopVentas.slice(0, 8).map(producto => ({
    date: producto.nombre.substring(0, 20) + '...',
    value: producto.ventasUltimos30Dias,
    category: producto.categoria,
    label: `${producto.ventasUltimos30Dias} unidades`
  })),
  
  // Rendimiento por vendedor
  errorTrend: rendimientoVendedores.map(vendedor => ({
    date: vendedor.nombre.split(' ')[0], // Solo el primer nombre
    value: vendedor.cumplimiento,
    label: `${vendedor.cumplimiento.toFixed(1)}%`
  })),
  
  // Comparación de fuentes de datos empresariales
  sourceComparison: mockDataSources.map(source => ({
    name: source.name.length > 25 ? source.name.substring(0, 22) + '...' : source.name,
    quality: source.quality,
    records: Math.round(source.recordCount / 1000), // En miles
    errors: source.errorCount
  })),
  
  // Distribución de ventas por categoría
  qualityDistribution: ventasPorCategoria.map(cat => ({
    name: cat.categoria,
    value: cat.porcentaje,
    fill: cat.color
  })),
  
  // Flujo de caja últimos 30 días
  flujoCaja: flujoCajaDetallado.slice(0, 15).map(item => ({
    date: new Date(item.fecha).toLocaleDateString('es-CL', { day: '2-digit', month: 'short' }),
    ingreso: item.tipo === 'ingreso' ? Math.round(item.monto / 1000000) : 0,
    egreso: item.tipo === 'egreso' ? Math.round(Math.abs(item.monto) / 1000000) : 0,
    saldo: Math.round(item.saldoAcumulado / 1000000)
  })),
  
  // Top 5 clientes por facturación
  topClientes: clientesTop.slice(0, 5).map(cliente => ({
    name: cliente.nombre.length > 30 ? cliente.nombre.substring(0, 27) + '...' : cliente.nombre,
    value: Math.round(cliente.totalCompras12Meses / 1000000),
    tipo: cliente.tipoCliente,
    margen: cliente.margenPromedio
  })),
  
  // Costos operacionales por categoría
  costosOperacionales: costosOperacionales.map(costo => ({
    categoria: costo.categoria,
    monto: Math.round(costo.montoMensual / 1000000),
    porcentaje: Math.round((costo.montoMensual / 25470000) * 100)
  }))
};

// Utility functions for generating dynamic data
export const refreshDashboardMetrics = (): DashboardMetric[] => {
  return mockDashboardMetrics.map(metric => ({
    ...metric,
    // Add small random variations to simulate real-time updates
    value: typeof metric.value === 'number' 
      ? Math.round(metric.value * (0.95 + Math.random() * 0.1))
      : metric.value
  }));
};

export const getRecentActivity = (limit: number = 10): ActivityItem[] => {
  return mockRecentActivity.slice(0, limit);
};

export const getDataSourcesByStatus = (status?: DataSource['status']): DataSource[] => {
  if (!status) return mockDataSources;
  return mockDataSources.filter(source => source.status === status);
};

export const getTopDataSources = (limit: number = 5): DataSource[] => {
  return [...mockDataSources]
    .sort((a, b) => b.quality - a.quality)
    .slice(0, limit);
};