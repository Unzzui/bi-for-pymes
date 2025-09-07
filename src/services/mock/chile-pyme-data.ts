import { 
  DataQualityScore, 
  QualityStatus, 
  TrendDirection 
} from '@/types';

// Datos súper realistas para PYMEs chilenas
export interface PYMEMetric {
  id: string;
  title: string;
  value: string | number;
  change: string;
  changeType: 'positive' | 'negative' | 'neutral';
  description: string;
  icon?: string;
  trend?: TrendDirection;
}

export interface ProductoTop {
  id: string;
  nombre: string;
  categoria: string;
  ventasUltimos30Dias: number;
  ingresoTotal: number; // en CLP
  margenBruto: number; // porcentaje
  stockActual: number;
  stockMinimo: number;
  proveedor: string;
  estacionalidad: 'alta' | 'media' | 'baja';
}

export interface VentaDetalle {
  fecha: string;
  cliente: string;
  producto: string;
  cantidad: number;
  precioUnitario: number;
  descuento: number;
  total: number;
  vendedor: string;
  canal: 'tienda' | 'online' | 'telefono' | 'whatsapp';
  formaPago: 'efectivo' | 'tarjeta' | 'transferencia' | 'credito';
}

export interface CostoOperacional {
  categoria: string;
  descripcion: string;
  montoMensual: number;
  esRecurrente: boolean;
  proveedor: string;
  fechaVencimiento?: string;
}

export interface FlujoCajaItem {
  fecha: string;
  concepto: string;
  tipo: 'ingreso' | 'egreso';
  monto: number;
  categoria: string;
  saldoAcumulado: number;
}

export interface ClienteTop {
  id: string;
  nombre: string;
  rut: string;
  tipoCliente: 'minorista' | 'mayorista' | 'empresa' | 'gobierno';
  totalCompras12Meses: number;
  ultimaCompra: string;
  frecuenciaPromedio: number; // días entre compras
  margenPromedio: number;
  ciudad: string;
  vendedorAsignado: string;
}

// Métricas específicas para PYMEs chilenas
export const pomeMetricsRealistas: PYMEMetric[] = [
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
    id: 'flujo-caja-proyectado',
    title: 'Flujo de Caja (30 días)',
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
    id: 'costo-adquisicion-cliente',
    title: 'Costo Adquisición Cliente',
    value: '$28.450',
    change: '-6.3%',
    changeType: 'positive',
    description: 'Costo promedio para adquirir un nuevo cliente',
    trend: 'down'
  },
  {
    id: 'rotacion-inventario',
    title: 'Rotación de Inventario',
    value: '4.2x',
    change: '+0.8x',
    changeType: 'positive',
    description: 'Veces que rota el inventario completo por año',
    trend: 'up'
  },
  {
    id: 'valor-promedio-venta',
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
    id: 'cobros-pendientes',
    title: 'Cobranzas Pendientes',
    value: '$89.230.000',
    change: '-18.6%',
    changeType: 'positive',
    description: 'Monto total de facturas por cobrar vencidas',
    trend: 'down'
  }
];

// Top 15 productos más vendidos - típicos de PYME chilena
export const productosTopVentas: ProductoTop[] = [
  {
    id: 'prod-001',
    nombre: 'Smartphone Samsung Galaxy A54 128GB',
    categoria: 'Tecnología',
    ventasUltimos30Dias: 87,
    ingresoTotal: 24356000,
    margenBruto: 22.5,
    stockActual: 23,
    stockMinimo: 15,
    proveedor: 'Distribuidora Tech Chile',
    estacionalidad: 'alta'
  },
  {
    id: 'prod-002',
    nombre: 'Notebook HP Pavilion 15.6" i5 8GB',
    categoria: 'Tecnología',
    ventasUltimos30Dias: 34,
    ingresoTotal: 23120000,
    margenBruto: 18.3,
    stockActual: 8,
    stockMinimo: 5,
    proveedor: 'Importadora ComputerMax',
    estacionalidad: 'media'
  },
  {
    id: 'prod-003',
    nombre: 'Refrigerador Samsung 300L No Frost',
    categoria: 'Electrodomésticos',
    ventasUltimos30Dias: 28,
    ingresoTotal: 18760000,
    margenBruto: 24.8,
    stockActual: 12,
    stockMinimo: 8,
    proveedor: 'Electro Distribución Sur',
    estacionalidad: 'baja'
  },
  {
    id: 'prod-004',
    nombre: 'Juego de Comedor 6 Sillas Madera',
    categoria: 'Muebles',
    ventasUltimos30Dias: 45,
    ingresoTotal: 16875000,
    margenBruto: 35.2,
    stockActual: 18,
    stockMinimo: 10,
    proveedor: 'Mueblería Bosque Nativo',
    estacionalidad: 'alta'
  },
  {
    id: 'prod-005',
    nombre: 'Lavadora Automática LG 8.5kg',
    categoria: 'Electrodomésticos',
    ventasUltimos30Dias: 31,
    ingresoTotal: 15810000,
    margenBruto: 20.1,
    stockActual: 14,
    stockMinimo: 8,
    proveedor: 'Electro Distribución Sur',
    estacionalidad: 'media'
  },
  {
    id: 'prod-006',
    nombre: 'Smart TV LG 55" 4K UHD',
    categoria: 'Tecnología',
    ventasUltimos30Dias: 26,
    ingresoTotal: 14560000,
    margenBruto: 16.7,
    stockActual: 11,
    stockMinimo: 6,
    proveedor: 'Distribuidora Tech Chile',
    estacionalidad: 'alta'
  },
  {
    id: 'prod-007',
    nombre: 'Colchón 2 Plazas Ortopédico Premium',
    categoria: 'Dormitorio',
    ventasUltimos30Dias: 38,
    ingresoTotal: 13680000,
    margenBruto: 42.3,
    stockActual: 22,
    stockMinimo: 15,
    proveedor: 'Fábrica de Colchones Chile',
    estacionalidad: 'media'
  },
  {
    id: 'prod-008',
    nombre: 'Sofá 3 Cuerpos Cuero Sintético',
    categoria: 'Muebles',
    ventasUltimos30Dias: 19,
    ingresoTotal: 12540000,
    margenBruto: 38.9,
    stockActual: 9,
    stockMinimo: 5,
    proveedor: 'Mueblería Bosque Nativo',
    estacionalidad: 'baja'
  },
  {
    id: 'prod-009',
    nombre: 'Bicicleta MTB Aro 29 Shimano',
    categoria: 'Deportes',
    ventasUltimos30Dias: 42,
    ingresoTotal: 11760000,
    margenBruto: 28.4,
    stockActual: 16,
    stockMinimo: 12,
    proveedor: 'Bike Import Chile',
    estacionalidad: 'alta'
  },
  {
    id: 'prod-010',
    nombre: 'Microondas Samsung 28L Digital',
    categoria: 'Electrodomésticos',
    ventasUltimos30Dias: 52,
    ingresoTotal: 10920000,
    margenBruto: 26.8,
    stockActual: 28,
    stockMinimo: 20,
    proveedor: 'Electro Distribución Sur',
    estacionalidad: 'media'
  }
];

// Clientes top de la PYME
export const clientesTop: ClienteTop[] = [
  {
    id: 'cli-001',
    nombre: 'Constructora Valle Norte SpA',
    rut: '96.789.123-4',
    tipoCliente: 'empresa',
    totalCompras12Meses: 89340000,
    ultimaCompra: '2025-09-04',
    frecuenciaPromedio: 18,
    margenPromedio: 19.8,
    ciudad: 'Santiago',
    vendedorAsignado: 'Carlos Morales'
  },
  {
    id: 'cli-002',
    nombre: 'Hotel Plaza del Mar Ltda.',
    rut: '78.456.789-2',
    tipoCliente: 'empresa',
    totalCompras12Meses: 67890000,
    ultimaCompra: '2025-09-05',
    frecuenciaPromedio: 25,
    margenPromedio: 22.1,
    ciudad: 'Viña del Mar',
    vendedorAsignado: 'María González'
  },
  {
    id: 'cli-003',
    nombre: 'Municipalidad de Rancagua',
    rut: '69.123.456-8',
    tipoCliente: 'gobierno',
    totalCompras12Meses: 45670000,
    ultimaCompra: '2025-08-28',
    frecuenciaPromedio: 45,
    margenPromedio: 15.2,
    ciudad: 'Rancagua',
    vendedorAsignado: 'Roberto Silva'
  },
  {
    id: 'cli-004',
    nombre: 'Supermercado Don Bosco',
    rut: '85.234.567-1',
    tipoCliente: 'mayorista',
    totalCompras12Meses: 38920000,
    ultimaCompra: '2025-09-06',
    frecuenciaPromedio: 12,
    margenPromedio: 16.8,
    ciudad: 'Concepción',
    vendedorAsignado: 'Ana Martínez'
  },
  {
    id: 'cli-005',
    nombre: 'Empresa de Servicios TechSol',
    rut: '77.345.678-9',
    tipoCliente: 'empresa',
    totalCompras12Meses: 34560000,
    ultimaCompra: '2025-09-03',
    frecuenciaPromedio: 32,
    margenPromedio: 24.7,
    ciudad: 'Valparaíso',
    vendedorAsignado: 'Carlos Morales'
  }
];

// Costos operacionales típicos de PYME chilena
export const costosOperacionales: CostoOperacional[] = [
  {
    categoria: 'Arriendo',
    descripcion: 'Arriendo local comercial + bodega',
    montoMensual: 2850000,
    esRecurrente: true,
    proveedor: 'Inmobiliaria San Martín'
  },
  {
    categoria: 'Servicios Básicos',
    descripcion: 'Electricidad comercial + agua + gas',
    montoMensual: 485000,
    esRecurrente: true,
    proveedor: 'CGE + Aguas Andinas + Lipigas'
  },
  {
    categoria: 'Sueldos',
    descripcion: 'Planilla completa 12 trabajadores',
    montoMensual: 18750000,
    esRecurrente: true,
    proveedor: 'Nómina interna'
  },
  {
    categoria: 'Marketing',
    descripcion: 'Facebook Ads + Google Ads + volantes',
    montoMensual: 890000,
    esRecurrente: true,
    proveedor: 'Agencia Digital Plus'
  },
  {
    categoria: 'Transporte',
    descripcion: 'Combustible + mantenimiento camiones',
    montoMensual: 1240000,
    esRecurrente: true,
    proveedor: 'Copec + Taller Hermanos López'
  },
  {
    categoria: 'Seguros',
    descripcion: 'Seguro local + mercadería + vehículos',
    montoMensual: 420000,
    esRecurrente: true,
    proveedor: 'Seguros del Estado'
  },
  {
    categoria: 'Tecnología',
    descripcion: 'Internet + software + sistema POS',
    montoMensual: 185000,
    esRecurrente: true,
    proveedor: 'Movistar + Microsoft + Sistema Vendex'
  },
  {
    categoria: 'Mantención',
    descripcion: 'Aseo + mantención equipos + seguridad',
    montoMensual: 650000,
    esRecurrente: true,
    proveedor: 'Varios proveedores'
  }
];

// Flujo de caja de los últimos 60 días
export const flujoCajaDetallado: FlujoCajaItem[] = [
  // Septiembre 2025
  { fecha: '2025-09-06', concepto: 'Ventas del día', tipo: 'ingreso', monto: 8340000, categoria: 'Ventas', saldoAcumulado: 82340000 },
  { fecha: '2025-09-06', concepto: 'Pago planilla', tipo: 'egreso', monto: -18750000, categoria: 'Sueldos', saldoAcumulado: 63590000 },
  { fecha: '2025-09-05', concepto: 'Ventas del día', tipo: 'ingreso', monto: 12450000, categoria: 'Ventas', saldoAcumulado: 82340000 },
  { fecha: '2025-09-05', concepto: 'Compra inventario', tipo: 'egreso', monto: -15670000, categoria: 'Inventario', saldoAcumulado: 69890000 },
  { fecha: '2025-09-04', concepto: 'Ventas del día', tipo: 'ingreso', monto: 9870000, categoria: 'Ventas', saldoAcumulado: 85560000 },
  { fecha: '2025-09-04', concepto: 'Pago arriendo', tipo: 'egreso', monto: -2850000, categoria: 'Arriendo', saldoAcumulado: 75690000 },
  { fecha: '2025-09-03', concepto: 'Ventas del día', tipo: 'ingreso', monto: 11230000, categoria: 'Ventas', saldoAcumulado: 78540000 },
  { fecha: '2025-09-03', concepto: 'Marketing mensual', tipo: 'egreso', monto: -890000, categoria: 'Marketing', saldoAcumulado: 67310000 },
  { fecha: '2025-09-02', concepto: 'Ventas del día', tipo: 'ingreso', monto: 7680000, categoria: 'Ventas', saldoAcumulado: 68200000 }
];

// Ventas detalladas últimos 30 días - muestra representativa
export const ventasDetalladas: VentaDetalle[] = [
  {
    fecha: '2025-09-06',
    cliente: 'Constructora Valle Norte SpA',
    producto: 'Notebook HP Pavilion 15.6" i5 8GB',
    cantidad: 8,
    precioUnitario: 679000,
    descuento: 0.05,
    total: 5160200,
    vendedor: 'Carlos Morales',
    canal: 'telefono',
    formaPago: 'transferencia'
  },
  {
    fecha: '2025-09-06',
    cliente: 'María Elena Contreras',
    producto: 'Refrigerador Samsung 300L No Frost',
    cantidad: 1,
    precioUnitario: 669000,
    descuento: 0.08,
    total: 615480,
    vendedor: 'Ana Martínez',
    canal: 'tienda',
    formaPago: 'tarjeta'
  },
  {
    fecha: '2025-09-05',
    cliente: 'Hotel Plaza del Mar Ltda.',
    producto: 'Smart TV LG 55" 4K UHD',
    cantidad: 12,
    precioUnitario: 559000,
    descuento: 0.12,
    total: 5903520,
    vendedor: 'María González',
    canal: 'telefono',
    formaPago: 'credito'
  },
  {
    fecha: '2025-09-05',
    cliente: 'Pedro Sánchez García',
    producto: 'Smartphone Samsung Galaxy A54 128GB',
    cantidad: 2,
    precioUnitario: 279000,
    descuento: 0.0,
    total: 558000,
    vendedor: 'Roberto Silva',
    canal: 'whatsapp',
    formaPago: 'transferencia'
  }
];

// Génerar datos de tendencia para gráficos (últimos 90 días)
export const generarDatosVentas90Dias = () => {
  const datos = [];
  const hoy = new Date();
  
  for (let i = 89; i >= 0; i--) {
    const fecha = new Date(hoy);
    fecha.setDate(fecha.getDate() - i);
    
    // Simular ventas diarias realistas con estacionalidad
    const diaSemana = fecha.getDay();
    const esFinSemana = diaSemana === 0 || diaSemana === 6;
    
    // Base de ventas más alta en fin de semana
    let ventaBase = esFinSemana ? 9500000 : 7200000;
    
    // Añadir variación mensual (más ventas a fin de mes)
    const diaMes = fecha.getDate();
    if (diaMes > 25) ventaBase *= 1.3;
    else if (diaMes > 20) ventaBase *= 1.15;
    
    // Variación aleatoria ±20%
    const variacion = (Math.random() - 0.5) * 0.4;
    const ventaFinal = Math.round(ventaBase * (1 + variacion));
    
    datos.push({
      fecha: fecha.toISOString().split('T')[0],
      ventas: ventaFinal,
      label: fecha.toLocaleDateString('es-CL', { day: '2-digit', month: 'short' })
    });
  }
  
  return datos;
};

// Génerar datos de productos por categoría
export const ventasPorCategoria = [
  { categoria: 'Tecnología', ventas: 89450000, porcentaje: 36.1, productos: 245, color: '#3B82F6' },
  { categoria: 'Electrodomésticos', ventas: 67230000, porcentaje: 27.1, productos: 189, color: '#10B981' },
  { categoria: 'Muebles', ventas: 45780000, porcentaje: 18.5, productos: 156, color: '#F59E0B' },
  { categoria: 'Dormitorio', ventas: 28940000, porcentaje: 11.7, productos: 98, color: '#EF4444' },
  { categoria: 'Deportes', ventas: 16250000, porcentaje: 6.6, productos: 67, color: '#8B5CF6' }
];

// Métricas de rendimiento por vendedor
export const rendimientoVendedores = [
  { 
    nombre: 'Carlos Morales', 
    ventasMes: 67890000, 
    metaMes: 65000000,
    cumplimiento: 104.4,
    clientesAtendidos: 89,
    ticketPromedio: 762550,
    comisionGanada: 2715000
  },
  { 
    nombre: 'María González', 
    ventasMes: 54320000, 
    metaMes: 58000000,
    cumplimiento: 93.7,
    clientesAtendidos: 76,
    ticketPromedio: 714740,
    comisionGanada: 2171600
  },
  { 
    nombre: 'Roberto Silva', 
    ventasMes: 48750000, 
    metaMes: 50000000,
    cumplimiento: 97.5,
    clientesAtendidos: 92,
    ticketPromedio: 529890,
    comisionGanada: 1950000
  },
  { 
    nombre: 'Ana Martínez', 
    ventasMes: 62180000, 
    metaMes: 60000000,
    cumplimiento: 103.6,
    clientesAtendidos: 84,
    ticketPromedio: 740240,
    comisionGanada: 2487200
  }
];

// Resumen ejecutivo para dashboard principal
export const resumenEjecutivo = {
  ventasTotalesMes: 247650000,
  costosOperacionalesMes: 25470000,
  margenBrutoMes: 46850000,
  margenNetoMes: 21380000,
  clientesNuevos: 187,
  clientesRecurrentes: 1456,
  productosVendidos: 2847,
  ticketPromedio: 156780,
  rotacionInventario: 4.2,
  diasPromedioCobro: 23,
  liquidezActual: 82340000
};

// Datos específicos para gráficos
export const datosGraficos = {
  ventasMensuales: generarDatosVentas90Dias(),
  categorias: ventasPorCategoria,
  vendedores: rendimientoVendedores,
  flujoCaja: flujoCajaDetallado.slice(0, 30),
  topProductos: productosTopVentas.slice(0, 10),
  topClientes: clientesTop,
  costosMensuales: costosOperacionales
};