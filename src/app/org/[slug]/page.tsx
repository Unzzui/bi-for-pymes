'use client';

import * as React from 'react';
import { createPortal } from 'react-dom';
import { Button } from '@/components/ui/button';
import { useSidebar } from '@/components/ui/sidebar';
import { ThemeSelector } from '@/components/theme-selector';
import { LayoutSelector, type LayoutType } from '@/components/layout-selector';
import { EmptyDashboard } from '@/components/dashboard/empty-dashboard';
import { DashboardSelector } from '@/components/dashboard/dashboard-selector';
import { useOrganizationDashboard } from '@/hooks/useOrganizationDashboard';
import { 
  Download,
  Maximize,
  Minimize,
  PanelLeftClose,
  PanelLeftOpen,
  Loader2
} from 'lucide-react';

// 🚀 Importar componentes de gráficos
import {
  VentasMensualesAreaChart,
  CostosPorCategoriaPieChart,
  VentasPorCategoriaPieChart,
} from '@/components/charts';
import { EditableChartWrapper } from '@/components/charts/editable-chart-wrapper';
import { BigNumberCard } from '@/components/dashboard/big-number-card';

export default function DynamicDashboard() {
  const [isFullscreen, setIsFullscreen] = React.useState(false);
  const [currentLayout, setCurrentLayout] = React.useState<LayoutType>('executive');
  const [selectedDashboard, setSelectedDashboard] = React.useState<any>(null);
  const [showDashboardSelector, setShowDashboardSelector] = React.useState(false);
  const { toggleSidebar, open: sidebarOpen } = useSidebar();
  
  // Usar hook para obtener datos dinámicos
  const { data: dashboardData, loading, error } = useOrganizationDashboard();

  // Listener para ESC key para salir de fullscreen
  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
      }
    };

    if (isFullscreen) {
      document.addEventListener('keydown', handleKeyDown);
      document.addEventListener('fullscreenchange', () => {
        if (!document.fullscreenElement) {
          setIsFullscreen(false);
        }
      });
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('fullscreenchange', () => {});
    };
  }, [isFullscreen]);

  const handleFullscreenToggle = () => {
    if (!isFullscreen) {
      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen();
      }
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
      setIsFullscreen(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin mx-auto" />
          <p className="text-muted-foreground">Cargando dashboard...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center space-y-4">
          <p className="text-destructive">Error cargando dashboard: {error}</p>
          <Button onClick={() => window.location.reload()}>
            Reintentar
          </Button>
        </div>
      </div>
    );
  }

  // Empty state - no data uploaded yet
  if (!dashboardData?.hasData && !selectedDashboard) {
    return (
      <div className="h-full">
        {/* Primero intentar cargar dashboards inteligentes */}
        <DashboardSelector 
          onSelectDashboard={setSelectedDashboard}
          selectedDashboard={selectedDashboard}
        />
        
        {/* El EmptyDashboard solo se muestra si DashboardSelector retorna null (sin dashboards) */}
        <EmptyDashboard 
          organizationName={dashboardData?.name || 'Tu Organización'}
          industry={dashboardData?.industry || 'No especificada'}
          size={dashboardData?.size || 'No especificado'}
        />
      </div>
    );
  }

  // Render layout functions
  const renderExecutiveLayout = () => (
    <div className="executive-grid">
      {/* FILA SUPERIOR */}
      <div className="executive-row border-b">
        <div className="executive-cell border-r chart-container">
          <VentasMensualesAreaChart 
            data={dashboardData.charts.sales} 
            title="Ingresos Mensuales"
            description={`Evolución de ingresos para ${dashboardData.name}`}
            className="h-full w-full rounded-none border-0 chart-container"
          />
        </div>
        
        <div className="executive-cell border-r chart-container">
          <CostosPorCategoriaPieChart 
            data={dashboardData.charts.costs} 
            title="Distribución de Costos"
            description="Análisis de gastos operativos"
            className="h-full w-full rounded-none border-0 chart-container"
          />
        </div>
        
        <div className="executive-cell chart-container">
          <VentasPorCategoriaPieChart
            data={dashboardData.charts.categories}
            title="Distribución por Categoría"
            description={`Análisis sectorial - ${dashboardData.industry}`}
            className="h-full w-full rounded-none border-0 chart-container"
          />
        </div>
      </div>

      {/* FILA INFERIOR */}
      <div className="executive-row">
        <div className="executive-cell border-r">
          <div className="grid grid-rows-2 h-full w-full gap-0">
            {dashboardData.kpis.slice(0, 2).map((kpi, index) => (
              <div key={index} className={`chart-container executive-cell ${index === 0 ? 'border-b' : ''}`}>
                <BigNumberCard
                  title={kpi.title}
                  value={kpi.value}
                  change={kpi.change}
                  trend={kpi.trend}
                  subtitle={kpi.subtitle}
                  className="h-full w-full rounded-none border-0 chart-container"
                />
              </div>
            ))}
          </div>
        </div>
        
        <div className="executive-cell col-span-2 chart-container">
          <div className="p-6 h-full flex flex-col">
            <h3 className="text-lg font-semibold mb-4">Resumen {dashboardData.name}</h3>
            <div className="grid grid-cols-2 gap-6 flex-1">
              {dashboardData.kpis.slice(2).map((kpi, index) => (
                <div key={index} className="space-y-2">
                  <div className="text-2xl font-bold text-foreground">{kpi.value}</div>
                  <div className="text-sm font-medium text-muted-foreground">{kpi.title}</div>
                  <div className={`text-sm ${kpi.trend === 'up' ? 'text-green-600' : kpi.trend === 'down' ? 'text-red-600' : 'text-muted-foreground'}`}>
                    {kpi.change} {kpi.subtitle}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t text-xs text-muted-foreground">
              Última actualización: {dashboardData.lastDataUpdate ? new Date(dashboardData.lastDataUpdate).toLocaleDateString() : 'No disponible'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderAnalyticsLayout = () => (
    <div className="analytics-layout">
      <div className="analytics-kpi-row">
        {dashboardData.kpis.slice(0, 4).map((kpi, index) => (
          <div key={index} className={`analytics-kpi-cell ${index < 3 ? 'border-r' : ''}`}>
            <BigNumberCard
              title={kpi.title}
              value={kpi.value}
              change={kpi.change}
              trend={kpi.trend}
              subtitle={kpi.subtitle}
              className="h-full w-full rounded-none border-0"
            />
          </div>
        ))}
      </div>

      <div className="analytics-chart-row">
        <div className="analytics-chart-cell border-r">
          <VentasMensualesAreaChart 
            data={dashboardData.charts.sales}
            title="Tendencia de Ventas" 
            description={`Análisis temporal - ${dashboardData.industry}`}
            className="h-full w-full rounded-none border-0"
          />
        </div>
        <div className="analytics-chart-cell">
          <VentasPorCategoriaPieChart 
            data={dashboardData.charts.categories}
            title="Distribución de Productos" 
            description="Análisis por categoría de negocio"
            className="h-full w-full rounded-none border-0"
          />
        </div>
      </div>
    </div>
  );

  const renderIntelligentDashboard = () => {
    if (!selectedDashboard?.data) {
      return (
        <div className="p-6 text-center">
          <p className="text-muted-foreground">Cargando datos del dashboard...</p>
        </div>
      );
    }
    
    const { kpis, charts, insights } = selectedDashboard.data;
    
    return (
      <div className="p-6 space-y-6">
        {/* KPIs Row */}
        {kpis && kpis.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {kpis.map((kpi: any, index: number) => (
              <BigNumberCard
                key={kpi.id || index}
                title={kpi.title}
                value={kpi.value}
                change={kpi.trend || 'stable'}
                trend={kpi.trend || 'stable'}
                subtitle={kpi.format || ''}
                className="h-full"
              />
            ))}
          </div>
        )}
        
        {/* Charts Grid - Sistema Universal de Edición de Gráficos */}
        {charts && charts.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {charts.map((chart: any, index: number) => (
              <div key={index} className="h-[400px]">
                <EditableChartWrapper
                  chart={chart}
                  chartId={`chart-${index}`}
                  onChartChange={(chartId, type, variant, config) => {
                    // Aquí puedes agregar lógica para persistir los cambios en la BD
                    console.log('🔄 Gráfico actualizado:', {
                      chartId,
                      newType: type,
                      variant,
                      config,
                      originalType: chart.type
                    })
                    
                    // TODO: Implementar persistencia en BD
                    // updateChartInDatabase(chartId, type, variant, config)
                  }}
                />
              </div>
            ))}
          </div>
        )}
        
        {/* Insights */}
        {insights && insights.length > 0 && (
          <div className="bg-muted/30 rounded-lg p-4">
            <h3 className="font-semibold mb-3">💡 Insights Inteligentes</h3>
            <ul className="space-y-2">
              {insights.map((insight: string, index: number) => (
                <li key={index} className="text-sm text-muted-foreground flex items-start gap-2">
                  <span className="text-primary">•</span>
                  {insight}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  };

  const renderLayout = () => {
    // Si hay dashboard inteligente seleccionado, renderizarlo
    if (selectedDashboard) {
      return renderIntelligentDashboard();
    }
    
    // Si no, usar layouts tradicionales
    switch (currentLayout) {
      case 'analytics': return renderAnalyticsLayout();
      default: return renderExecutiveLayout();
    }
  };

  const dashboardContent = (
    <div className={`flex flex-col h-screen ${
      isFullscreen ? 'fixed inset-0 z-[9999] bg-background' : ''
    }`}>
      
      {/* HEADER */}
      <div className="flex items-center justify-between px-4 py-3 border-b bg-background/95 backdrop-blur-sm shrink-0">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-bold">
            {selectedDashboard ? selectedDashboard.title : (dashboardData?.name || 'Dashboard')}
          </h2>
          <span className="text-xs text-muted-foreground">
            {selectedDashboard 
              ? selectedDashboard.type.replace('_', ' ').toUpperCase()
              : `${dashboardData?.industry || 'General'} • ${dashboardData?.size || 'Empresa'}`
            }
          </span>
          {selectedDashboard && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowDashboardSelector(!showDashboardSelector)}
              className="text-xs"
            >
              Cambiar Dashboard
            </Button>
          )}
        </div>
        <div className="flex items-center gap-2">
          {!isFullscreen && (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleSidebar}
                className="hover:bg-muted/50"
              >
                {sidebarOpen ? (
                  <PanelLeftClose className="h-4 w-4" />
                ) : (
                  <PanelLeftOpen className="h-4 w-4" />
                )}
              </Button>
              <div className="h-4 w-px bg-border"></div>
            </>
          )}
          
          <LayoutSelector 
            value={currentLayout}
            onChange={setCurrentLayout}
            variant={isFullscreen ? "compact" : "default"}
            className="mr-2"
          />
          
          <div className="h-4 w-px bg-border"></div>
          <ThemeSelector />
          <div className="h-4 w-px bg-border"></div>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={handleFullscreenToggle}
            className="hover:bg-muted/50"
          >
            {isFullscreen ? (
              <Minimize className="h-4 w-4 mr-1" />
            ) : (
              <Maximize className="h-4 w-4 mr-1" />
            )}
            {isFullscreen ? "Salir" : "Completa"}
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-1" />
            Export
          </Button>
        </div>
      </div>

      {/* SELECTOR DE DASHBOARDS INTELIGENTES */}
      {showDashboardSelector && (
        <div className="border-b bg-background/95 backdrop-blur-sm p-4">
          <DashboardSelector 
            onSelectDashboard={(dashboard) => {
              setSelectedDashboard(dashboard);
              setShowDashboardSelector(false);
            }}
            selectedDashboard={selectedDashboard}
          />
        </div>
      )}

      {/* LAYOUT DINÁMICO */}
      <div 
        className={`flex-1 min-h-0 overflow-auto ${currentLayout === 'analytics' ? 'grid grid-rows-2' : ''}`}
      >
        <style jsx global>{`
          .chart-container {
            height: 100% !important;
            width: 100% !important;
            display: flex !important;
            flex-direction: column !important;
          }
          .chart-container > div {
            height: 100% !important;
            width: 100% !important;
            flex: 1 !important;
            display: flex !important;
            flex-direction: column !important;
          }
          .executive-grid {
            display: grid !important;
            grid-template-rows: 1fr 1fr !important;
            height: 100% !important;
            width: 100% !important;
            gap: 0 !important;
            overflow: hidden !important;
          }
          .executive-row {
            display: grid !important;
            grid-template-columns: 1fr 1fr 1fr !important;
            height: 100% !important;
            gap: 0 !important;
            min-height: 0 !important;
          }
          .executive-cell {
            height: 100% !important;
            min-height: 0 !important;
            display: flex !important;
            flex-direction: column !important;
          }
          .analytics-layout {
            height: calc(100vh - 140px) !important;
            max-height: calc(100vh - 140px) !important;
            display: grid !important;
            grid-template-rows: 128px 1fr !important;
            gap: 0 !important;
            overflow: hidden !important;
            min-height: 0 !important;
          }
          .analytics-kpi-row {
            height: 128px !important;
            display: grid !important;
            grid-template-columns: 1fr 1fr 1fr 1fr !important;
            gap: 0 !important;
            border-bottom: 1px solid hsl(var(--border)) !important;
          }
          .analytics-chart-row {
            flex: 1 !important;
            display: grid !important;
            grid-template-columns: 1fr 1fr !important;
            gap: 0 !important;
            min-height: 0 !important;
            height: 100% !important;
            overflow: hidden !important;
          }
          .analytics-kpi-cell {
            height: 128px !important;
            display: flex !important;
            flex-direction: column !important;
            min-height: 0 !important;
            overflow: hidden !important;
            justify-content: center !important;
            align-items: center !important;
          }
          .analytics-chart-cell {
            display: flex !important;
            flex-direction: column !important;
            min-height: 0 !important;
            height: 100% !important;
            overflow: hidden !important;
            flex: 1 !important;
          }
        `}</style>
        
        {renderLayout()}
      </div>
    </div>
  );

  // Si está en fullscreen, renderizar usando portal directo al body
  if (isFullscreen && typeof window !== 'undefined') {
    return createPortal(dashboardContent, document.body);
  }

  return dashboardContent;
}