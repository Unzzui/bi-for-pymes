'use client';

import * as React from 'react';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  BarChart3,
  FileSpreadsheet,
  TrendingUp,
  Users,
  DollarSign,
  AlertCircle,
  Loader2,
  RefreshCw,
  Upload
} from 'lucide-react';
import Link from 'next/link';

// Types para los datos de la organización
interface OrganizationData {
  id: string;
  name: string;
  slug: string;
  onboarding_completed: boolean;
  files_count: number;
  datasets_count: number;
  metrics_count: number;
  has_dashboard: boolean;
  latest_upload?: string;
}

interface DashboardConfig {
  id: string;
  name: string;
  description?: string;
  layout_type: string;
  widgets: any[];
  data_sources: any[];
}

interface CalculatedMetric {
  id: string;
  metric_name: string;
  metric_type: string;
  metric_value: number;
  metric_category?: string;
  dataset_name: string;
  calculated_at: string;
}

export default function CustomDashboardPage() {
  const params = useParams();
  const slug = params.slug as string;
  
  const [organization, setOrganization] = useState<OrganizationData | null>(null);
  const [dashboardConfig, setDashboardConfig] = useState<DashboardConfig | null>(null);
  const [metrics, setMetrics] = useState<CalculatedMetric[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // TODO: Reemplazar con user session real
  const mockUserId = 'a1a1a1a1-b2b2-c3c3-d4d4-e5e5e5e5e5e5';

  useEffect(() => {
    loadDashboardData();
  }, [slug]);

  const loadDashboardData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Obtener información de la organización
      const orgResponse = await fetch(`/api/organizations/by-slug/${slug}`);
      if (!orgResponse.ok) {
        throw new Error('Organización no encontrada');
      }
      const orgData = await orgResponse.json();
      setOrganization(orgData.organization);

      // Si no ha completado onboarding, mostrar estado apropiado
      if (!orgData.organization.onboarding_completed) {
        setIsLoading(false);
        return;
      }

      // Obtener configuración del dashboard
      const dashboardResponse = await fetch(`/api/dashboard/config/${orgData.organization.id}`);
      if (dashboardResponse.ok) {
        const dashboardData = await dashboardResponse.json();
        setDashboardConfig(dashboardData.config);
      }

      // Obtener métricas calculadas
      const metricsResponse = await fetch(`/api/dashboard/metrics/${orgData.organization.id}`);
      if (metricsResponse.ok) {
        const metricsData = await metricsResponse.json();
        setMetrics(metricsData.metrics || []);
      }

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      setError(error instanceof Error ? error.message : 'Error cargando datos del dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = () => {
    loadDashboardData();
  };

  if (isLoading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return <ErrorState error={error} onRetry={handleRefresh} />;
  }

  if (!organization) {
    return <NotFoundState slug={slug} />;
  }

  // Si no ha completado onboarding
  if (!organization.onboarding_completed) {
    return <OnboardingRequiredState organization={organization} />;
  }

  // Si no tiene datos subidos
  if (organization.files_count === 0) {
    return <NoDataState organization={organization} />;
  }

  // Si no tiene dashboard configurado
  if (!organization.has_dashboard) {
    return <NoDashboardState organization={organization} />;
  }

  // Dashboard principal con datos
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold">{organization.name}</h1>
            <p className="text-muted-foreground">Dashboard personalizado</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={handleRefresh} className="gap-2">
              <RefreshCw className="h-4 w-4" />
              Actualizar
            </Button>
            <Button variant="outline" className="gap-2">
              <Upload className="h-4 w-4" />
              <Link href={`/org/${slug}/setup`}>Subir más datos</Link>
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Archivos</p>
                  <p className="text-2xl font-bold">{organization.files_count}</p>
                </div>
                <FileSpreadsheet className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Datasets</p>
                  <p className="text-2xl font-bold">{organization.datasets_count}</p>
                </div>
                <BarChart3 className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Métricas</p>
                  <p className="text-2xl font-bold">{organization.metrics_count}</p>
                </div>
                <TrendingUp className="h-8 w-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Última carga</p>
                  <p className="text-sm font-medium">
                    {organization.latest_upload 
                      ? new Date(organization.latest_upload).toLocaleDateString()
                      : 'N/A'
                    }
                  </p>
                </div>
                <Users className="h-8 w-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Metrics Display */}
        {metrics.length > 0 && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Métricas Calculadas</CardTitle>
              <CardDescription>
                Insights automáticos generados de tus datos
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {metrics.map((metric) => (
                  <div key={metric.id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">{metric.metric_name}</h4>
                      <Badge variant="outline">
                        {metric.metric_type}
                      </Badge>
                    </div>
                    <p className="text-2xl font-bold text-primary">
                      {metric.metric_type === 'percentage' 
                        ? `${metric.metric_value.toFixed(1)}%`
                        : metric.metric_value.toLocaleString()
                      }
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {metric.metric_category && (
                        <span className="capitalize">{metric.metric_category}</span>
                      )}
                      {metric.metric_category && ' • '}
                      {metric.dataset_name}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Dashboard Config Display */}
        {dashboardConfig && (
          <Card>
            <CardHeader>
              <CardTitle>{dashboardConfig.name}</CardTitle>
              {dashboardConfig.description && (
                <CardDescription>{dashboardConfig.description}</CardDescription>
              )}
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Badge>{dashboardConfig.layout_type}</Badge>
                  <span className="text-sm text-muted-foreground">
                    {dashboardConfig.widgets.length} widgets configurados
                  </span>
                </div>
                
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Dashboard personalizado en desarrollo. Los gráficos se generarán automáticamente 
                    basados en el análisis de tus datos de Excel.
                  </AlertDescription>
                </Alert>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

// Componentes de estado
function DashboardSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-6">
        <div className="space-y-6">
          <Skeleton className="h-20 w-full" />
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-20" />
            ))}
          </div>
          <Skeleton className="h-40 w-full" />
        </div>
      </div>
    </div>
  );
}

function ErrorState({ error, onRetry }: { error: string; onRetry: () => void }) {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <Card className="w-full max-w-md">
        <CardContent className="pt-6 text-center space-y-4">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto" />
          <div>
            <h3 className="text-lg font-semibold">Error</h3>
            <p className="text-sm text-muted-foreground">{error}</p>
          </div>
          <Button onClick={onRetry} className="w-full">
            Intentar de nuevo
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function NotFoundState({ slug }: { slug: string }) {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <Card className="w-full max-w-md">
        <CardContent className="pt-6 text-center space-y-4">
          <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto" />
          <div>
            <h3 className="text-lg font-semibold">Organización no encontrada</h3>
            <p className="text-sm text-muted-foreground">
              No se pudo encontrar la organización "{slug}"
            </p>
          </div>
          <Button asChild>
            <Link href="/auth/login">Volver al login</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function OnboardingRequiredState({ organization }: { organization: OrganizationData }) {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <Card className="w-full max-w-md">
        <CardContent className="pt-6 text-center space-y-4">
          <Loader2 className="h-12 w-12 text-primary mx-auto animate-spin" />
          <div>
            <h3 className="text-lg font-semibold">Configuración pendiente</h3>
            <p className="text-sm text-muted-foreground">
              {organization.name} necesita completar la configuración inicial
            </p>
          </div>
          <Button asChild>
            <Link href="/onboarding">Completar configuración</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function NoDataState({ organization }: { organization: OrganizationData }) {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <Card className="w-full max-w-md">
        <CardContent className="pt-6 text-center space-y-4">
          <Upload className="h-12 w-12 text-muted-foreground mx-auto" />
          <div>
            <h3 className="text-lg font-semibold">¡Bienvenido a {organization.name}!</h3>
            <p className="text-sm text-muted-foreground">
              Sube tus primeros archivos Excel para crear tu dashboard personalizado
            </p>
          </div>
          <Button asChild>
            <Link href={`/org/${organization.slug}/setup`}>Subir archivos</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function NoDashboardState({ organization }: { organization: OrganizationData }) {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <Card className="w-full max-w-md">
        <CardContent className="pt-6 text-center space-y-4">
          <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto" />
          <div>
            <h3 className="text-lg font-semibold">Dashboard en proceso</h3>
            <p className="text-sm text-muted-foreground">
              Tienes {organization.files_count} archivo{organization.files_count > 1 ? 's' : ''} subido{organization.files_count > 1 ? 's' : ''}.
              Estamos generando tu dashboard personalizado.
            </p>
          </div>
          <div className="flex gap-2">
            <Button asChild variant="outline">
              <Link href={`/org/${organization.slug}/setup`}>Ver archivos</Link>
            </Button>
            <Button onClick={() => window.location.reload()}>
              Actualizar
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}