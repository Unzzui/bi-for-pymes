import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';

export interface OrganizationDashboardData {
  id: string;
  name: string;
  slug: string;
  industry: string;
  size: string;
  hasData: boolean;
  dataSourcesCount: number;
  lastDataUpdate: string | null;
  metrics: any[];
  kpis: {
    title: string;
    value: string;
    change: string;
    trend: 'up' | 'down' | 'neutral';
    subtitle: string;
  }[];
  charts: {
    sales: any[];
    costs: any[];
    categories: any[];
  };
}

export function useOrganizationDashboard() {
  const params = useParams();
  const slug = params.slug as string;
  const [data, setData] = useState<OrganizationDashboardData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Obtener datos de la organización
        const response = await fetch(`/api/organization/${slug}/dashboards`, {
          credentials: 'include',
        });

        if (response.ok) {
          const dashboardData = await response.json();
          setData(dashboardData);
        } else if (response.status === 404) {
          // Organización no tiene datos aún
          setData({
            id: '',
            name: '',
            slug,
            industry: '',
            size: '',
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
          });
        } else {
          throw new Error('Error cargando dashboard');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error desconocido');
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    if (slug) {
      fetchDashboardData();
    }
  }, [slug]);

  return { data, loading, error, refetch: () => window.location.reload() };
}