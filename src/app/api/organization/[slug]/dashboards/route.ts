import { NextRequest, NextResponse } from 'next/server';
import { JWTService } from '@/services/auth/jwt';
import { pgOrganizationService } from '@/services/database/pg-organizations';
import { Client } from 'pg';
import { readdir, readFile } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    // Get current user from JWT
    const currentUser = await JWTService.getCurrentUser(request);
    
    if (!currentUser) {
      return NextResponse.json(
        { error: 'No autorizado. Se requiere autenticación.' },
        { status: 401 }
      );
    }

    const { slug } = await params;
    
    // Get organization data
    const organization = await pgOrganizationService.getBySlug(slug);
    
    if (!organization) {
      return NextResponse.json(
        { error: 'Organización no encontrada' },
        { status: 404 }
      );
    }

    // Check if user has access to this organization
    const hasAccess = await pgOrganizationService.hasAccess(organization.id, currentUser.userId);
    
    if (!hasAccess) {
      return NextResponse.json(
        { error: 'No tienes acceso a esta organización' },
        { status: 403 }
      );
    }

    // Buscar dashboards generados para esta organización desde PostgreSQL
    const dashboards = await getGeneratedDashboardsFromDB(organization.id);

    return NextResponse.json({
      success: true,
      organization: {
        id: organization.id,
        name: organization.name,
        slug: organization.slug
      },
      dashboards,
      totalDashboards: dashboards.length,
      lastUpdate: dashboards.length > 0 ? Math.max(...dashboards.map(d => new Date(d.lastUpdate).getTime())) : null
    });

  } catch (error) {
    console.error('Error getting organization dashboards:', error);
    
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

async function getGeneratedDashboardsFromDB(organizationId: string) {
  const client = new Client({
    host: process.env.PGHOST,
    port: parseInt(process.env.PGPORT || '5432'),
    database: process.env.PGDATABASE,
    user: process.env.PGUSER,
    password: process.env.PGPASSWORD,
  });

  try {
    await client.connect();
    
    // Consultar dashboards generados con información relacionada
    const query = `
      WITH dashboard_stats AS (
        SELECT 
          gd.id,
          gd.dashboard_type,
          gd.dashboard_name,
          gd.dashboard_description,
          gd.priority,
          gd.created_at,
          gd.updated_at,
          gd.uploaded_file_id,
          uf.original_filename,
          COUNT(DISTINCT ck.id) as kpis_count,
          COUNT(DISTINCT cd.id) as charts_count,
          COUNT(DISTINCT gi.id) as insights_count
        FROM generated_dashboards gd
        LEFT JOIN uploaded_files uf ON gd.uploaded_file_id = uf.id
        LEFT JOIN datasets d ON d.uploaded_file_id = gd.uploaded_file_id
        LEFT JOIN calculated_kpis ck ON ck.dataset_id = d.id AND ck.kpi_category = gd.dashboard_type
        LEFT JOIN chart_data cd ON cd.dataset_id = d.id AND cd.chart_category = gd.dashboard_type
        LEFT JOIN generated_insights gi ON gi.organization_id = gd.organization_id
        WHERE gd.organization_id = $1 AND gd.is_active = true
        GROUP BY gd.id, gd.dashboard_type, gd.dashboard_name, gd.dashboard_description, 
                 gd.priority, gd.created_at, gd.updated_at, gd.uploaded_file_id, uf.original_filename
      )
      SELECT * FROM dashboard_stats
      ORDER BY priority DESC, created_at DESC
    `;
    
    const result = await client.query(query, [organizationId]);
    
    const dashboards = result.rows.map(row => ({
      id: row.id,
      type: row.dashboard_type,
      title: row.dashboard_name,
      description: row.dashboard_description,
      fileId: row.uploaded_file_id,
      filename: row.original_filename,
      kpis: parseInt(row.kpis_count) || 0,
      charts: parseInt(row.charts_count) || 0,
      insights: parseInt(row.insights_count) || 0,
      lastUpdate: row.updated_at || row.created_at,
      priority: row.priority,
      status: 'ready'
    }));
    
    console.log(`📊 Encontrados ${dashboards.length} dashboards para org ${organizationId}`);
    return dashboards;
    
  } catch (error) {
    console.error('Error consultando dashboards desde PostgreSQL:', error);
    return [];
  } finally {
    await client.end();
  }
}

function getPriorityByType(dashboardType: string): number {
  const priorities = {
    'ingresos': 10,
    'costos': 9,
    'clientes': 8,
    'operacional': 7,
    'recursos_humanos': 6,
    'general': 5
  };
  
  return priorities[dashboardType as keyof typeof priorities] || 1;
}

// Endpoint para obtener un dashboard específico
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const currentUser = await JWTService.getCurrentUser(request);
    if (!currentUser) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    const { slug } = await params;
    const { dashboardId } = await request.json();
    
    const organization = await pgOrganizationService.getBySlug(slug);
    if (!organization) {
      return NextResponse.json({ error: 'Organización no encontrada' }, { status: 404 });
    }

    const hasAccess = await pgOrganizationService.hasAccess(organization.id, currentUser.userId);
    if (!hasAccess) {
      return NextResponse.json({ error: 'Sin acceso' }, { status: 403 });
    }

    // Buscar dashboard específico
    const dashboards = await getGeneratedDashboardsFromDB(organization.id);
    const dashboard = dashboards.find(d => d.id === dashboardId);
    
    if (!dashboard) {
      return NextResponse.json({ error: 'Dashboard no encontrado' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      dashboard
    });

  } catch (error) {
    console.error('Error obteniendo dashboard específico:', error);
    return NextResponse.json({ error: 'Error interno' }, { status: 500 });
  }
}