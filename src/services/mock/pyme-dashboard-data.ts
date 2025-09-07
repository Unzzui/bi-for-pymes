// 📊 DATOS MOCK PARA DASHBOARD PYME CHILENA
// Datos realistas para demostrar valor del producto

// 💰 Ventas mensuales con fluctuaciones realistas de PYME
export const ventasMensualesPYME = [
  { mes: 'Enero', ventas: 247, meta: 250, costos: 180 },
  { mes: 'Febrero', ventas: 189, meta: 250, costos: 165 },
  { mes: 'Marzo', ventas: 298, meta: 250, costos: 195 },
  { mes: 'Abril', ventas: 267, meta: 250, costos: 175 },
  { mes: 'Mayo', ventas: 234, meta: 250, costos: 170 },
  { mes: 'Junio', ventas: 312, meta: 250, costos: 200 },
  { mes: 'Julio', ventas: 278, meta: 250, costos: 185 },
  { mes: 'Agosto', ventas: 291, meta: 250, costos: 190 },
  { mes: 'Septiembre', ventas: 267, meta: 250, costos: 180 }
];

// 👥 Productividad por departamento - típico de PYME
export const productividadDepartamentos = [
  { departamento: 'Ventas', productividad: 112, meta: 100, empleados: 8 },
  { departamento: 'Producción', productividad: 95, meta: 105, empleados: 15 },
  { departamento: 'Administración', productividad: 88, meta: 90, empleados: 5 },
  { departamento: 'Logística', productividad: 102, meta: 100, empleados: 7 },
  { departamento: 'Calidad', productividad: 118, meta: 110, empleados: 3 }
];

// 💸 Flujo de caja semanal - crítico para PYMEs
export const flujoCajaSemanal = [
  { fecha: '2024-09-01', ingresos: 85.2, egresos: 67.8, saldo_acumulado: 17.4 },
  { fecha: '2024-09-02', ingresos: 92.5, egresos: 71.3, saldo_acumulado: 38.6 },
  { fecha: '2024-09-03', ingresos: 78.9, egresos: 69.2, saldo_acumulado: 48.3 },
  { fecha: '2024-09-04', ingresos: 103.7, egresos: 74.5, saldo_acumulado: 77.5 },
  { fecha: '2024-09-05', ingresos: 88.4, egresos: 66.1, saldo_acumulado: 99.8 },
  { fecha: '2024-09-06', ingresos: 95.6, egresos: 72.3, saldo_acumulado: 123.1 },
  { fecha: '2024-09-07', ingresos: 89.2, egresos: 68.7, saldo_acumulado: 143.6 }
];

// 🏷️ Distribución de costos - realista para manufactura/retail
export const costosPorCategoria = [
  { categoria: 'Personal', monto: 89.2, porcentaje: 42 },
  { categoria: 'Arriendo', monto: 34.7, porcentaje: 16 },
  { categoria: 'Materias Primas', monto: 52.3, porcentaje: 25 },
  { categoria: 'Marketing', monto: 18.9, porcentaje: 9 },
  { categoria: 'Otros', monto: 16.8, porcentaje: 8 }
];

// 📈 Indicadores empresariales comparados con industria
export const indicadoresEmpresariales = [
  { indicador: 'Rentabilidad', actual: 18.5, meta: 15, industria: 12.8 },
  { indicador: 'Liquidez', actual: 2.3, meta: 2.0, industria: 1.8 },
  { indicador: 'Endeudamiento', actual: 45.2, meta: 50, industria: 55.3 },
  { indicador: 'Rotación Inventario', actual: 8.2, meta: 6, industria: 7.1 },
  { indicador: 'Satisfacción Cliente', actual: 92.1, meta: 85, industria: 78.5 },
  { indicador: 'Productividad', actual: 103.2, meta: 100, industria: 95.8 }
];

// 🎯 Salud financiera general
export const saludFinancieraData = [
  { indicador: 'Liquidez', porcentaje: 87, fill: 'var(--chart-1)' },
  { indicador: 'Rentabilidad', porcentaje: 92, fill: 'var(--chart-2)' },
  { indicador: 'Endeudamiento', porcentaje: 78, fill: 'var(--chart-3)' },
  { indicador: 'Eficiencia', porcentaje: 85, fill: 'var(--chart-4)' }
];

// 📊 KPIs principales para presentar a inversionistas/bancos
export const kpisPYME = [
  {
    titulo: 'Facturación Mensual',
    valor: '$267.890.000',
    cambio: '+8.2%',
    tendencia: 'up',
    descripcion: 'vs mes anterior',
    porcentaje: 87,
    color: 'var(--chart-1)'
  },
  {
    titulo: 'Margen Bruto',
    valor: '23.4%',
    cambio: '+1.2%',
    tendencia: 'up',
    descripcion: 'sobre ventas',
    porcentaje: 78,
    color: 'var(--chart-2)'
  },
  {
    titulo: 'Clientes Activos',
    valor: '1,247',
    cambio: '+34',
    tendencia: 'up',
    descripcion: 'este mes',
    porcentaje: 92,
    color: 'var(--chart-3)'
  },
  {
    titulo: 'Órdenes Procesadas',
    valor: '3,891',
    cambio: '+156',
    tendencia: 'up',
    descripcion: 'últimos 30 días',
    porcentaje: 84,
    color: 'var(--chart-4)'
  },
  {
    titulo: 'Flujo de Caja',
    valor: '$143.600.000',
    cambio: '+12.8%',
    tendencia: 'up',
    descripcion: 'acumulado',
    porcentaje: 91,
    color: 'var(--chart-5)'
  },
  {
    titulo: 'ROI Marketing',
    valor: '14.8%',
    cambio: '+2.1%',
    tendencia: 'up',
    descripcion: 'retorno inversión',
    porcentaje: 74,
    color: 'var(--chart-1)'
  }
];

// 🎖️ Logros y alertas ejecutivas
export const logrosDestacados = [
  'Ventas superaron meta en 25% por tercer mes consecutivo',
  'Satisfacción del cliente alcanzó 92.1% (meta: 85%)',
  'ROI de marketing mejoró 2.1% vs mes anterior',
  'Salud financiera en 87% (objetivo: 80%)'
];

export const areasMejora = [
  'Productividad de Producción bajo meta (95% vs 105%)',
  'Costos de personal representan 42% del total',
  'Planificar estrategia Q4 para mantener crecimiento',
  'Optimizar procesos logísticos y administración'
];

// 🏢 Información de la empresa demo
export const infoEmpresa = {
  nombre: 'TechnoCell SpA',
  rubro: 'Electrónicos y Tecnología',
  empleados: 38,
  ubicacion: 'Santiago, Chile',
  tipo: 'PYME Chilena',
  añoFundacion: 2018
};
