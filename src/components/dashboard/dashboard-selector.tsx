'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Building, 
  DollarSign,
  BarChart3,
  Loader2,
  RefreshCw
} from 'lucide-react';

interface Dashboard {
  id: string;
  type: string;
  title: string;
  description: string;
  fileId: string;
  kpis: number;
  charts: number;
  insights: number;
  lastUpdate: string;
  priority: number;
  status: string;
  data: any;
}

interface DashboardSelectorProps {
  onSelectDashboard: (dashboard: Dashboard) => void;
  selectedDashboard: Dashboard | null;
}

export function DashboardSelector({ onSelectDashboard, selectedDashboard }: DashboardSelectorProps) {
  const params = useParams();
  const slug = params.slug as string;
  
  const [dashboards, setDashboards] = useState<Dashboard[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboards = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`/api/organization/${slug}/dashboards`, {
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        const dashboards = data.dashboards || [];
        setDashboards(dashboards);
        
        // Auto-seleccionar el primer dashboard si hay alguno disponible
        if (dashboards.length > 0 && !selectedDashboard) {
          await loadDashboardData(dashboards[0]);
        }
        
        // Si no hay dashboards, terminar loading inmediatamente
        setLoading(false);
      } else {
        // Si hay error, también terminar loading
        setLoading(false);
        throw new Error('Error cargando dashboards');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
      console.error('Error fetching dashboards:', err);
      setLoading(false);
    }
  };

  const loadDashboardData = async (dashboard: Dashboard) => {
    try {
      const response = await fetch(`/api/organization/${slug}/dashboard/${dashboard.id}`, {
        credentials: 'include',
      });

      if (response.ok) {
        const data = await response.json();
        const enrichedDashboard = {
          ...dashboard,
          data: data.dashboard
        };
        onSelectDashboard(enrichedDashboard);
      } else {
        console.error('Error cargando datos del dashboard');
        onSelectDashboard(dashboard); // Seleccionar sin datos completos
      }
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      onSelectDashboard(dashboard); // Seleccionar sin datos completos
    }
  };

  useEffect(() => {
    if (slug) {
      // Fetch dashboards sin mostrar loading inicialmente
      fetchDashboards();
    }
  }, [slug]);

  const getDashboardIcon = (type: string) => {
    const icons = {
      'ingresos': TrendingUp,
      'costos': TrendingDown,
      'clientes': Users,
      'operacional': Building,
      'recursos_humanos': Users,
      'general': BarChart3
    };
    
    const Icon = icons[type as keyof typeof icons] || BarChart3;
    return <Icon className="h-5 w-5" />;
  };

  const getDashboardColor = (type: string): string => {
    const colors = {
      'ingresos': 'bg-green-500/10 text-green-700 border-green-200',
      'costos': 'bg-red-500/10 text-red-700 border-red-200',
      'clientes': 'bg-blue-500/10 text-blue-700 border-blue-200',
      'operacional': 'bg-purple-500/10 text-purple-700 border-purple-200',
      'recursos_humanos': 'bg-orange-500/10 text-orange-700 border-orange-200',
      'general': 'bg-gray-500/10 text-gray-700 border-gray-200'
    };
    
    return colors[type as keyof typeof colors] || colors.general;
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-center space-x-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Verificando dashboards disponibles...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center space-y-4">
            <p className="text-destructive">Error: {error}</p>
            <Button onClick={fetchDashboards} variant="outline" size="sm">
              <RefreshCw className="h-4 w-4 mr-2" />
              Reintentar
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (dashboards.length === 0) {
    return null; // No mostrar nada, el EmptyDashboard se encarga
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Dashboards Disponibles</h2>
        <Button onClick={fetchDashboards} variant="ghost" size="sm">
          <RefreshCw className="h-4 w-4" />
        </Button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {dashboards.map((dashboard) => (
          <Card
            key={dashboard.id}
            className={`cursor-pointer transition-all hover:shadow-md ${
              selectedDashboard?.id === dashboard.id 
                ? 'ring-2 ring-primary ring-offset-2' 
                : 'hover:shadow-lg'
            }`}
            onClick={() => loadDashboardData(dashboard)}
          >
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-2">
                  {getDashboardIcon(dashboard.type)}
                  <div>
                    <CardTitle className="text-base">{dashboard.title}</CardTitle>
                    <Badge 
                      variant="outline" 
                      className={`mt-1 text-xs ${getDashboardColor(dashboard.type)}`}
                    >
                      {dashboard.type.replace('_', ' ').toUpperCase()}
                    </Badge>
                  </div>
                </div>
              </div>
              <CardDescription className="text-sm">
                {dashboard.description}
              </CardDescription>
            </CardHeader>
            
            <CardContent className="pt-0">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-lg font-bold text-primary">{dashboard.kpis}</div>
                  <div className="text-xs text-muted-foreground">KPIs</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-primary">{dashboard.charts}</div>
                  <div className="text-xs text-muted-foreground">Gráficos</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-primary">{dashboard.insights}</div>
                  <div className="text-xs text-muted-foreground">Insights</div>
                </div>
              </div>
              
              <div className="mt-3 pt-3 border-t text-xs text-muted-foreground">
                Actualizado: {new Date(dashboard.lastUpdate).toLocaleDateString()}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      
      {dashboards.length > 0 && (
        <div className="text-sm text-muted-foreground text-center">
          {dashboards.length} dashboard{dashboards.length !== 1 ? 's' : ''} generado{dashboards.length !== 1 ? 's' : ''} automáticamente
        </div>
      )}
    </div>
  );
}