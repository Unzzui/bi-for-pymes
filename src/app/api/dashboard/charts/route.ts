import { NextRequest, NextResponse } from 'next/server';
import { mockDataSources, mockDataQualityScores, generateTimeSeriesData, mockChartData } from '@/services/mock/dashboard-data';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const organizationId = searchParams.get('organizationId');
    const chartType = searchParams.get('chartType');
    const timeRange = parseInt(searchParams.get('timeRange') || '30');

    if (!organizationId || !chartType) {
      return NextResponse.json(
        { error: 'Organization ID and chart type required' },
        { status: 400 }
      );
    }

    let data;

    switch (chartType) {
      case 'qualityTrend':
        // Tendencia de ventas diarias en millones CLP - últimos días
        data = mockChartData.qualityTrend.slice(-timeRange).map(point => ({
          date: point.date,
          quality: point.value + (Math.random() - 0.5) * 2, // Rename 'value' to 'quality' for chart component
          label: new Date(point.date).toLocaleDateString('es-CL', { month: 'short', day: 'numeric' })
        }));
        break;
        
      case 'sourceComparison':
        // Comparación de sistemas empresariales (ERP, CRM, etc.)
        data = mockChartData.sourceComparison.map(source => ({
          name: source.name,
          quality: source.quality + (Math.random() - 0.5) * 3,
          records: source.records,
          errors: source.errors
        }));
        break;
        
      case 'qualityDistribution':
        // Distribución de ventas por categoría de productos
        data = mockChartData.qualityDistribution.map(cat => ({
          name: cat.name,
          value: cat.value + (Math.random() - 0.5) * 2,
          fill: cat.fill
        }));
        break;
        
      case 'recordsProcessed':
        // Productos más vendidos del mes
        data = mockChartData.recordsProcessed.map(producto => ({
          date: producto.date,
          value: producto.value + Math.round((Math.random() - 0.5) * 8),
          category: producto.category,
          label: producto.label
        }));
        break;
        
      case 'errorTrend':
        // Rendimiento por vendedor (% cumplimiento meta)
        data = mockChartData.errorTrend.map(vendedor => ({
          date: vendedor.date,
          value: Math.round((vendedor.value + (Math.random() - 0.5) * 5) * 10) / 10,
          label: vendedor.label
        }));
        break;
        
      case 'flujoCaja':
        // Flujo de caja diario últimos 15 días
        data = mockChartData.flujoCaja.map(item => ({
          date: item.date,
          ingreso: item.ingreso + Math.round((Math.random() - 0.5) * 2),
          egreso: item.egreso + Math.round((Math.random() - 0.5) * 1),
          saldo: item.saldo + Math.round((Math.random() - 0.5) * 3)
        }));
        break;
        
      case 'topClientes':
        // Top 5 clientes por facturación anual
        data = mockChartData.topClientes.map(cliente => ({
          name: cliente.name,
          value: cliente.value + Math.round((Math.random() - 0.5) * 5),
          tipo: cliente.tipo,
          margen: cliente.margen
        }));
        break;
        
      case 'costosOperacionales':
        // Distribución de costos operacionales mensuales
        data = mockChartData.costosOperacionales.map(costo => ({
          categoria: costo.categoria,
          monto: costo.monto + Math.round((Math.random() - 0.5) * 0.5),
          porcentaje: costo.porcentaje
        }));
        break;
        
      default:
        return NextResponse.json({ error: 'Invalid chart type' }, { status: 400 });
    }

    return NextResponse.json({ data });
  } catch (error) {
    console.error('Error fetching chart data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch chart data' },
      { status: 500 }
    );
  }
}