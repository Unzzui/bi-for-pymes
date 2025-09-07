import { NextRequest, NextResponse } from 'next/server';
import { JWTService } from '@/services/auth/jwt';
import { pgOrganizationService } from '@/services/database/pg-organizations';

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

    // Generate dashboard data based on organization info
    const dashboardData = generateDashboardData(organization);

    return NextResponse.json(dashboardData);

  } catch (error) {
    console.error('Error getting organization dashboard:', error);
    
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}

function generateDashboardData(organization: any) {
  // Check if organization has uploaded data (we'll implement this logic later)
  const hasData = false; // For now, assume no data until Excel is uploaded
  
  if (!hasData) {
    // Return empty state for organizations without data
    return {
      id: organization.id,
      name: organization.name,
      slug: organization.slug,
      industry: organization.company_industry || 'No especificada',
      size: organization.company_size || 'No especificado',
      hasData: false,
      dataSourcesCount: 0,
      lastDataUpdate: null,
      metrics: [],
      kpis: [],
      charts: {
        sales: [],
        costs: [],
        categories: []
      }
    };
  }

  // Generate sample data based on organization's industry and size
  const industryMultiplier = getIndustryMultiplier(organization.company_industry);
  const sizeMultiplier = getSizeMultiplier(organization.company_size);
  
  const baseMetrics = {
    sales: 50000 * industryMultiplier * sizeMultiplier,
    costs: 30000 * industryMultiplier * sizeMultiplier,
    customers: 100 * sizeMultiplier,
    growth: Math.random() * 20 - 5 // -5% to +15%
  };

  return {
    id: organization.id,
    name: organization.name,
    slug: organization.slug,
    industry: organization.company_industry || 'No especificada',
    size: organization.company_size || 'No especificado',
    hasData: true,
    dataSourcesCount: 1,
    lastDataUpdate: new Date().toISOString(),
    metrics: generateMetrics(baseMetrics),
    kpis: generateKPIs(baseMetrics, organization.company_industry),
    charts: generateChartData(baseMetrics, organization.company_industry)
  };
}

function getIndustryMultiplier(industry: string): number {
  const multipliers: Record<string, number> = {
    'technology': 1.5,
    'finance': 2.0,
    'healthcare': 1.3,
    'retail': 1.0,
    'manufacturing': 1.2,
    'education': 0.8,
    'consulting': 1.1,
    'construction': 1.4,
    'food': 0.9,
    'other': 1.0
  };
  return multipliers[industry] || 1.0;
}

function getSizeMultiplier(size: string): number {
  const multipliers: Record<string, number> = {
    'micro': 0.5,
    'small': 1.0,
    'medium': 3.0,
    'large': 10.0
  };
  return multipliers[size] || 1.0;
}

function generateKPIs(baseMetrics: any, industry: string) {
  const revenue = baseMetrics.sales;
  const costs = baseMetrics.costs;
  const profit = revenue - costs;
  const margin = ((profit / revenue) * 100).toFixed(1);
  const growth = baseMetrics.growth.toFixed(1);

  return [
    {
      title: "Ingresos Mes",
      value: `$${(revenue / 1000).toFixed(0)}K`,
      change: `${growth > 0 ? '+' : ''}${growth}%`,
      trend: growth > 0 ? 'up' : 'down' as const,
      subtitle: "vs mes anterior"
    },
    {
      title: "Margen Bruto",
      value: `${margin}%`,
      change: `+2.1%`,
      trend: 'up' as const,
      subtitle: "Sobre ventas"
    },
    {
      title: "Clientes",
      value: `${baseMetrics.customers}`,
      change: `+${Math.floor(Math.random() * 10)}`,
      trend: 'up' as const,
      subtitle: "Activos este mes"
    },
    {
      title: "Costos Op.",
      value: `$${(costs / 1000).toFixed(0)}K`,
      change: `${((costs / revenue) * 100).toFixed(0)}% sobre ventas`,
      trend: 'neutral' as const,
      subtitle: "Gastos operativos"
    }
  ];
}

function generateMetrics(baseMetrics: any) {
  return [
    {
      id: 1,
      name: "Completitud",
      value: Math.floor(Math.random() * 20) + 80,
      target: 95,
      status: "good"
    },
    {
      id: 2, 
      name: "Precisión",
      value: Math.floor(Math.random() * 15) + 85,
      target: 98,
      status: "excellent"
    },
    {
      id: 3,
      name: "Consistencia", 
      value: Math.floor(Math.random() * 25) + 75,
      target: 90,
      status: "warning"
    }
  ];
}

function generateChartData(baseMetrics: any, industry: string) {
  const months = ['Ene', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  const salesData = months.map((month, i) => ({
    month,
    sales: baseMetrics.sales * (0.8 + Math.random() * 0.4) * (1 + i * 0.1)
  }));

  const categoryData = industry === 'retail' 
    ? [
        { name: 'Ropa', value: 45, fill: 'hsl(var(--chart-1))' },
        { name: 'Accesorios', value: 30, fill: 'hsl(var(--chart-2))' },
        { name: 'Calzado', value: 25, fill: 'hsl(var(--chart-3))' }
      ]
    : [
        { name: 'Producto A', value: 40, fill: 'hsl(var(--chart-1))' },
        { name: 'Producto B', value: 35, fill: 'hsl(var(--chart-2))' },
        { name: 'Producto C', value: 25, fill: 'hsl(var(--chart-3))' }
      ];

  return {
    sales: salesData,
    costs: salesData.map(item => ({
      ...item,
      costs: item.sales * 0.6
    })),
    categories: categoryData
  };
}