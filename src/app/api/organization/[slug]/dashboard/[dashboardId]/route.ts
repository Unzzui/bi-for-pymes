import { NextRequest, NextResponse } from 'next/server';
import { JWTService } from '@/services/auth/jwt';
import { pgOrganizationService } from '@/services/database/pg-organizations';
import { Client } from 'pg';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string; dashboardId: string }> }
) {
  try {
    const currentUser = await JWTService.getCurrentUser(request);
    if (!currentUser) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const { slug, dashboardId } = await params;
    
    const organization = await pgOrganizationService.getBySlug(slug);
    if (!organization) {
      return NextResponse.json({ error: 'Organización no encontrada' }, { status: 404 });
    }

    const hasAccess = await pgOrganizationService.hasAccess(organization.id, currentUser.userId);
    if (!hasAccess) {
      return NextResponse.json({ error: 'Sin acceso' }, { status: 403 });
    }

    // Obtener datos completos del dashboard desde PostgreSQL
    const dashboardData = await getDashboardDataFromDB(organization.id, dashboardId);
    
    if (!dashboardData) {
      return NextResponse.json({ error: 'Dashboard no encontrado' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      dashboard: dashboardData
    });

  } catch (error) {
    console.error('Error obteniendo dashboard específico:', error);
    return NextResponse.json({ error: 'Error interno' }, { status: 500 });
  }
}

async function getDashboardDataFromDB(organizationId: string, dashboardId: string) {
  const client = new Client({
    host: process.env.PGHOST,
    port: parseInt(process.env.PGPORT || '5432'),
    database: process.env.PGDATABASE,
    user: process.env.PGUSER,
    password: process.env.PGPASSWORD,
  });

  try {
    await client.connect();
    
    // 1. Obtener información básica del dashboard
    const dashboardQuery = `
      SELECT gd.*, uf.original_filename, uf.created_at as file_uploaded_at
      FROM generated_dashboards gd
      LEFT JOIN uploaded_files uf ON gd.uploaded_file_id = uf.id
      WHERE gd.id = $1 AND gd.organization_id = $2 AND gd.is_active = true
    `;
    
    const dashboardResult = await client.query(dashboardQuery, [dashboardId, organizationId]);
    
    if (dashboardResult.rows.length === 0) {
      return null;
    }
    
    const dashboard = dashboardResult.rows[0];
    
    // 2. Obtener KPIs del dashboard
    const kpisQuery = `
      SELECT ck.*
      FROM calculated_kpis ck
      JOIN datasets d ON ck.dataset_id = d.id
      WHERE d.uploaded_file_id = $1 
        AND ck.organization_id = $2 
        AND ck.kpi_category = $3
      ORDER BY ck.created_at DESC
    `;
    
    const kpisResult = await client.query(kpisQuery, [
      dashboard.uploaded_file_id, 
      organizationId, 
      dashboard.dashboard_type
    ]);
    
    // 3. Obtener datos de gráficos
    const chartsQuery = `
      SELECT cd.*
      FROM chart_data cd
      JOIN datasets d ON cd.dataset_id = d.id
      WHERE d.uploaded_file_id = $1 
        AND cd.organization_id = $2 
        AND cd.chart_category = $3
      ORDER BY cd.created_at DESC
    `;
    
    const chartsResult = await client.query(chartsQuery, [
      dashboard.uploaded_file_id,
      organizationId,
      dashboard.dashboard_type
    ]);
    
    // 4. Obtener insights generados
    const insightsQuery = `
      SELECT gi.*
      FROM generated_insights gi
      JOIN datasets d ON gi.dataset_id = d.id
      WHERE d.uploaded_file_id = $1 AND gi.organization_id = $2
      ORDER BY gi.created_at DESC
      LIMIT 10
    `;
    
    const insightsResult = await client.query(insightsQuery, [
      dashboard.uploaded_file_id,
      organizationId
    ]);
    
    // 5. Ensamblar datos completos del dashboard
    const dashboardData = {
      id: dashboard.id,
      type: dashboard.dashboard_type,
      title: dashboard.dashboard_name,
      description: dashboard.dashboard_description,
      priority: dashboard.priority,
      lastUpdate: dashboard.updated_at || dashboard.created_at,
      filename: dashboard.original_filename,
      
      // KPIs procesados
      kpis: kpisResult.rows.map(kpi => ({
        id: kpi.id,
        title: kpi.kpi_name,
        value: kpi.formatted_value || kpi.calculated_value?.toString() || '0',
        change: kpi.trend_percentage ? `${kpi.trend_percentage > 0 ? '+' : ''}${kpi.trend_percentage}%` : '',
        trend: kpi.trend_direction || 'stable',
        subtitle: kpi.kpi_type === 'sum' ? 'Total' : 
                 kpi.kpi_type === 'avg' ? 'Promedio' : 
                 kpi.kpi_type === 'count' ? 'Cantidad' : 'Métrica',
        format: kpi.kpi_type,
        color: getTrendColor(kpi.trend_direction)
      })),
      
      // Gráficos procesados
      charts: chartsResult.rows.map(chart => ({
        id: chart.id,
        type: chart.chart_type,
        title: chart.chart_name,
        description: `Gráfico de ${chart.chart_category}`,
        data: chart.chart_data,
        config: chart.chart_config || {
          xAxis: chart.group_by_field || 'name',
          yAxis: chart.value_field || 'value',
          color: 'hsl(var(--chart-1))'
        }
      })),
      
      // Insights procesados
      insights: insightsResult.rows.map(insight => insight.insight_description),
      
      // Metadatos
      metadata: {
        createdAt: dashboard.created_at,
        updatedAt: dashboard.updated_at,
        fileId: dashboard.uploaded_file_id,
        kpisCount: kpisResult.rows.length,
        chartsCount: chartsResult.rows.length,
        insightsCount: insightsResult.rows.length
      }
    };
    
    console.log(`📊 Dashboard ${dashboardId} cargado con ${kpisResult.rows.length} KPIs, ${chartsResult.rows.length} gráficos`);
    
    return dashboardData;
    
  } catch (error) {
    console.error('Error obteniendo datos del dashboard desde PostgreSQL:', error);
    return null;
  } finally {
    await client.end();
  }
}

function getTrendColor(trend: string): string {
  switch (trend) {
    case 'up': return 'success';
    case 'down': return 'warning';
    case 'stable': return 'secondary';
    default: return 'primary';
  }
}