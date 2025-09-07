// 🚀 Datos mock para Dashboard Profesional PYME Chilena
// Layout predefinido con 6 secciones estratégicas

// TOP SELLERS DATA
export const topSellersData = [
  {
    id: '1',
    name: 'María González',
    sales: 2450000,
    target: 2000000,
    percentage: 122.5,
    trend: 'up' as const
  },
  {
    id: '2', 
    name: 'Carlos Mendoza',
    sales: 1980000,
    target: 2000000,
    percentage: 99.0,
    trend: 'stable' as const
  },
  {
    id: '3',
    name: 'Ana Rodríguez',
    sales: 1750000,
    target: 2000000,
    percentage: 87.5,
    trend: 'down' as const
  },
  {
    id: '4',
    name: 'Pedro Silva',
    sales: 1680000,
    target: 1500000,
    percentage: 112.0,
    trend: 'up' as const
  },
  {
    id: '5',
    name: 'Laura Morales',
    sales: 1420000,
    target: 1500000,
    percentage: 94.7,
    trend: 'stable' as const
  }
]

// VENTAS POR CATEGORÍA DATA (Para el pie chart tipo costos)
export const ventasPorCategoriaData = [
  {
    categoria: 'productos',
    monto: 85.2,
    porcentaje: 45
  },
  {
    categoria: 'servicios', 
    monto: 56.8,
    porcentaje: 30
  },
  {
    categoria: 'consultoria',
    monto: 28.4,
    porcentaje: 15
  },
  {
    categoria: 'suscripciones',
    monto: 14.2,
    porcentaje: 7.5
  },
  {
    categoria: 'otros',
    monto: 4.7,
    porcentaje: 2.5
  }
]

// DISTRIBUTION DATA (Lo que se vendió) - MANTENER PARA OTROS LAYOUTS
export const distributionData = [
  { name: 'Electrónicos', value: 45, percentage: 35, color: 'hsl(var(--chart-1))' },
  { name: 'Ropa', value: 32, percentage: 25, color: 'hsl(var(--chart-2))' },
  { name: 'Hogar', value: 25, percentage: 19, color: 'hsl(var(--chart-3))' },
  { name: 'Deportes', value: 18, percentage: 14, color: 'hsl(var(--chart-4))' },
  { name: 'Libros', value: 9, percentage: 7, color: 'hsl(var(--chart-5))' }
]

// BIG NUMBERS DATA
export const bigNumbersData = {
  totalSales: {
    title: 'Ventas Totales',
    value: 15750000,
    change: '+12.5%',
    trend: 'up' as const,
    subtitle: 'Producto más vendido: iPhone 15 Pro'
  },
  totalRevenue: {
    title: 'Ingresos del Mes', 
    value: 8920000,
    change: '+8.2%',
    trend: 'up' as const,
    subtitle: 'Meta mensual: $10M'
  },
  totalOrders: {
    title: 'Órdenes Procesadas',
    value: 1240,
    change: '+15.3%', 
    trend: 'up' as const,
    subtitle: 'Promedio por día: 41'
  }
}

// MARGIN GAUGE DATA
export const marginData = {
  title: 'Margen Bruto',
  value: '32.5%',
  percentage: 65, // Para el gauge (32.5 * 2 para que se vea bien)
  change: '+2.1%',
  trend: 'up' as const,
  description: 'Meta: 35%'
}

// MONTHLY REVENUE DATA (para gráfico de líneas)
export const monthlyRevenueData = [
  { mes: 'Ene', ventas: 6500000, meta: 6000000, costos: 4200000 },
  { mes: 'Feb', ventas: 7200000, meta: 6500000, costos: 4800000 },
  { mes: 'Mar', ventas: 6800000, meta: 7000000, costos: 4600000 },
  { mes: 'Abr', ventas: 8100000, meta: 7500000, costos: 5400000 },
  { mes: 'May', ventas: 7900000, meta: 8000000, costos: 5300000 },
  { mes: 'Jun', ventas: 8920000, meta: 8500000, costos: 6020000 }, // Mes actual
]

// MONTHLY COSTS BREAKDOWN
export const monthlyCostsData = [
  { categoria: 'Personal', monto: 3500000, porcentaje: 58.2 },
  { categoria: 'Inventario', monto: 1520000, porcentaje: 25.3 },
  { categoria: 'Operaciones', monto: 1000000, porcentaje: 16.6 },
]

// LAYOUT CONFIGURATION
export const layoutConfig = {
  topRow: [
    { component: 'revenue', title: 'Ingresos', span: 2 },
    { component: 'costs', title: 'Costos', span: 2 }, 
    { component: 'margin', title: 'Margen', span: 1 }
  ],
  bottomRow: [
    { component: 'bigNumbers', title: 'Ventas Totales', span: 2 },
    { component: 'distribution', title: 'Distribución', span: 2 },
    { component: 'topSellers', title: 'Top Vendedores', span: 2 }
  ]
}

// INVENTARIO POR CATEGORÍA (Para operaciones - Stock actual)
export const inventarioPorCategoriaData = [
  {
    categoria: 'Blusas y Camisas',
    monto: 450,
    porcentaje: 28
  },
  {
    categoria: 'Pantalones', 
    monto: 380,
    porcentaje: 24
  },
  {
    categoria: 'Vestidos',
    monto: 285,
    porcentaje: 18
  },
  {
    categoria: 'Accesorios',
    monto: 320,
    porcentaje: 20
  },
  {
    categoria: 'Calzado',
    monto: 160,
    porcentaje: 10
  }
]

// PRODUCTIVIDAD POR ÁREA (Para operaciones)
export const productividadPorAreaData = [
  {
    categoria: 'Ventas',
    monto: 92,
    porcentaje: 35
  },
  {
    categoria: 'Bodega', 
    monto: 78,
    porcentaje: 25
  },
  {
    categoria: 'Caja',
    monto: 85,
    porcentaje: 20
  },
  {
    categoria: 'Probadores',
    monto: 73,
    porcentaje: 10
  },
  {
    categoria: 'Vitrina',
    monto: 88,
    porcentaje: 10
  }
]

// PRODUCTOS CRÍTICOS DATA (Para operaciones - Productos con problemas de stock)
export const productosCriticosData = [
  {
    id: '1',
    name: 'Blusa Floral Talla M',
    sales: 3,  // Stock actual
    target: 20, // Stock mínimo
    percentage: 15.0, // % del stock mínimo
    trend: 'down' as const
  },
  {
    id: '2', 
    name: 'Jeans Skinny Negro T-28',
    sales: 2,
    target: 15,
    percentage: 13.3,
    trend: 'down' as const
  },
  {
    id: '3',
    name: 'Vestido Coctel Azul',
    sales: 0,
    target: 8,
    percentage: 0,
    trend: 'down' as const
  },
  {
    id: '4',
    name: 'Zapatos Tacón #37',
    sales: 1,
    target: 10,
    percentage: 10.0,
    trend: 'down' as const
  },
  {
    id: '5',
    name: 'Cartera Cuero Marrón',
    sales: 4,
    target: 12,
    percentage: 33.3,
    trend: 'stable' as const
  }
]

// FLUJO DE MERCANCÍA DATA (Recepción vs Despacho para operaciones)
export const flujoMercanciaData = [
  { mes: 'Lun', ventas: 120, meta: 95, costos: 0 }, // ventas=recepción, meta=despacho
  { mes: 'Mar', ventas: 85, meta: 110, costos: 0 },
  { mes: 'Mié', ventas: 150, meta: 130, costos: 0 },
  { mes: 'Jue', ventas: 95, meta: 88, costos: 0 },
  { mes: 'Vie', ventas: 180, meta: 165, costos: 0 },
  { mes: 'Sáb', ventas: 75, meta: 195, costos: 0 },
  { mes: 'Dom', ventas: 0, meta: 120, costos: 0 }
]