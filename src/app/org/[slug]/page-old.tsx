'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useSidebar } from '@/components/ui/sidebar';
import { 
  TrendingUp, 
  TrendingDown, 
  Database, 
  Shield, 
  AlertTriangle,
  CheckCircle,
  Award,
  Activity,
  BarChart3,
  Share2,
  Download,
  Maximize2,
  Minimize2,
  Eye,
  EyeOff,
  Target
} from 'lucide-react';

// Import shadcn/ui chart components
import {
  DataQualityAreaChart,
  DataSourcesBarChart,
  QualityTrendsLineChart,
  DataIssuesPieChart,
  DataQualityRadarChart,
  OverallScoreRadialChart
} from '@/components/charts';

// Import mock data for DataQuality BI context
import {
  dataQualityEvolution,
  dataSources,
  qualityTrends,
  dataIssues,
  dataQualityRadar,
  overallScore,
  kpiCards,
  businessMetrics
} from '@/services/mock/data-quality-mock';

// Alertas ejecutivas para el contexto del negocio
const alertasEjecutivas = [
  {
    tipo: 'highlight',
    mensaje: 'Calidad de datos mejoró 12% este mes',
    accion: 'Revisar métricas de éxito',
    prioridad: 'Alta'
  },
  {
    tipo: 'normal', 
    mensaje: 'Fuente "Excel Ventas" requiere atención',
    accion: 'Verificar conexión y validaciones',
    prioridad: 'Media'
  },
  {
    tipo: 'normal',
    mensaje: '3 alertas críticas pendientes de resolución',
    accion: 'Asignar responsables',
    prioridad: 'Alta'
  }
];

export default function DataQualityDashboard() {
  const { state, toggleSidebar } = useSidebar();
  const isSidebarExpanded = state === 'expanded';
  const [isFullScreen, setIsFullScreen] = React.useState(false);

  const toggleFullScreen = () => {
    setIsFullScreen(!isFullScreen);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'Dashboard DataQuality BI - Demo',
        text: 'Revisa nuestro dashboard de calidad de datos profesional',
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Enlace copiado al portapapeles');
    }
  };

  const handleExportPDF = () => {
    window.print();
  };

  return (
    <div className={`w-full transition-all duration-300 ${
      isFullScreen ? 'fixed inset-0 z-50 bg-background p-6 overflow-auto' : ''
    } ${!isSidebarExpanded ? 'max-w-none' : ''}`}>
      
      {/* HEADER CON CONTROLES DE VISTA */}
      <div className={`relative overflow-hidden border rounded-xl bg-gradient-to-br from-card via-card to-muted/20 shadow-lg transition-all duration-300 ${
        isFullScreen ? 'p-4' : 'p-8'
      }`}>
        <div className="relative z-10">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center space-x-3 mb-2">
                <div className="w-12 h-12 bg-gradient-to-br from-foreground/10 to-foreground/5 rounded-xl flex items-center justify-center shadow-sm">
                  <Shield className="h-6 w-6 text-blue-500" />
                </div>
                <div>
                  <h1 className={`font-bold tracking-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent ${
                    isFullScreen ? 'text-2xl' : 'text-4xl'
                  }`}>
                    Dashboard DataQuality BI
                  </h1>
                </div>
              </div>
              <p className={`font-medium text-muted-foreground ${
                isFullScreen ? 'text-lg mt-1' : 'text-xl mt-3'
              }`}>De Excel vergonzoso a dashboard profesional</p>
              <div className="flex items-center space-x-3 mt-2">
                <Badge variant="secondary" className="font-medium">Demo Septiembre 2024</Badge>
                <div className="w-1 h-1 bg-muted-foreground rounded-full"></div>
                <p className="text-sm text-muted-foreground">Plataforma para PYMEs</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Button 
                  variant={isFullScreen ? "default" : "ghost"} 
                  size="sm" 
                  onClick={toggleFullScreen}
                  className="shadow-sm hover:shadow-md transition-all"
                  title={isFullScreen ? "Salir pantalla completa" : "Pantalla completa"}
                >
                  {isFullScreen ? (
                    <Minimize2 className="h-4 w-4 mr-2" />
                  ) : (
                    <Maximize2 className="h-4 w-4 mr-2" />
                  )}
                  {isFullScreen ? "Salir" : "Pantalla Completa"}
                </Button>
                {!isFullScreen && (
                  <>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={toggleSidebar} 
                      className="shadow-sm hover:shadow-md transition-all hover:bg-muted/50"
                      title={isSidebarExpanded ? "Ocultar sidebar" : "Mostrar sidebar"}
                    >
                      {isSidebarExpanded ? (
                        <EyeOff className="h-4 w-4 mr-2" />
                      ) : (
                        <Eye className="h-4 w-4 mr-2" />
                      )}
                      {isSidebarExpanded ? "Ocultar" : "Mostrar"}
                    </Button>
                    <div className="h-4 w-px bg-border"></div>
                  </>
                )}
                <Button variant="outline" size="sm" onClick={handleShare} className="shadow-sm hover:shadow-md transition-shadow">
                  <Share2 className="h-4 w-4 mr-2" />
                  Compartir
                </Button>
                <Button variant="outline" size="sm" onClick={handleExportPDF} className="shadow-sm hover:shadow-md transition-shadow">
                  <Download className="h-4 w-4 mr-2" />
                  Exportar
                </Button>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Última actualización</p>
                <p className="text-sm font-semibold">Hace 2 minutos</p>
                <div className="flex items-center justify-end mt-1">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                  <span className="text-xs text-muted-foreground ml-2">En tiempo real</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* Elementos decorativos sutiles */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-foreground/5 to-transparent rounded-bl-full"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-foreground/3 to-transparent rounded-tr-full"></div>
      </div>

      <div className={`space-y-8 ${isFullScreen ? 'space-y-6' : 'space-y-8'}`}>

        {/* 🎯 KPIs PRINCIPALES */}
        <div className={`grid gap-6 transition-all duration-300 ${
          isFullScreen 
            ? 'grid-cols-2 lg:grid-cols-3' 
            : isSidebarExpanded 
              ? 'md:grid-cols-2 lg:grid-cols-3' 
              : 'md:grid-cols-3 lg:grid-cols-6'
        }`}>
          {kpiCards.map((kpi, index) => {
            const Icon = 
              kpi.title.includes('Calidad') ? Shield :
              kpi.title.includes('Fuentes') ? Database :
              kpi.title.includes('Registros') ? BarChart3 :
              kpi.title.includes('Alertas') ? AlertTriangle :
              kpi.title.includes('Tiempo') ? Activity :
              Target;

            return (
              <Card key={index} className="group hover:shadow-lg transition-all duration-300 border-0 bg-gradient-to-br from-card to-muted/20 hover:scale-[1.02]">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                  <CardTitle className="text-sm font-medium">
                    {kpi.title}
                  </CardTitle>
                  <div className="w-10 h-10 bg-gradient-to-br from-foreground/10 to-foreground/5 rounded-lg flex items-center justify-center group-hover:from-foreground/15 group-hover:to-foreground/8 transition-colors">
                    <Icon className="h-5 w-5 text-foreground" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold mb-2">{kpi.value}</div>
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-muted-foreground flex items-center">
                      {kpi.trend === 'up' ? (
                        <div className="w-6 h-6 bg-emerald-50 dark:bg-emerald-950/20 rounded-full flex items-center justify-center mr-2">
                          <TrendingUp className="h-3 w-3 text-emerald-600" />
                        </div>
                      ) : (
                        <div className="w-6 h-6 bg-red-50 dark:bg-red-950/20 rounded-full flex items-center justify-center mr-2">
                          <TrendingDown className="h-3 w-3 text-red-600" />
                        </div>
                      )}
                      <span className="font-medium">{kpi.change}</span>
                    </p>
                    <Badge variant="secondary" className="text-xs">
                      {kpi.description}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* 📊 GRÁFICOS PRINCIPALES CON SHADCN/UI */}
        <div className={`grid gap-6 transition-all duration-300 ${
          isFullScreen 
            ? 'grid-cols-1 lg:grid-cols-2' 
            : isSidebarExpanded 
              ? 'md:grid-cols-1 lg:grid-cols-2' 
              : 'md:grid-cols-2 lg:grid-cols-3'
        }`}>
          {/* Evolución de Calidad - Area Chart */}
          <div className={`${isFullScreen ? 'col-span-1 lg:col-span-2' : 'md:col-span-2 lg:col-span-2'}`}>
            <DataQualityAreaChart 
              data={dataQualityEvolution}
              className="shadow-xl hover:shadow-2xl transition-shadow border-0 bg-gradient-to-br from-card to-card/50"
            />
          </div>

          {/* Score General - Radial Chart */}
          <OverallScoreRadialChart 
            data={overallScore}
            className="shadow-xl hover:shadow-2xl transition-shadow border-0 bg-gradient-to-br from-card to-card/50"
          />
        </div>

        {/* 📈 GRÁFICOS SECUNDARIOS */}
        <div className={`grid gap-6 transition-all duration-300 ${
          isFullScreen 
            ? 'grid-cols-1 lg:grid-cols-2' 
            : isSidebarExpanded 
              ? 'md:grid-cols-1 lg:grid-cols-2' 
              : 'md:grid-cols-2 lg:grid-cols-3'
        }`}>
          {/* Fuentes de Datos - Bar Chart */}
          <DataSourcesBarChart 
            data={dataSources}
            className="shadow-xl hover:shadow-2xl transition-shadow border-0 bg-gradient-to-br from-card to-card/50"
          />

          {/* Tendencias - Line Chart */}
          <QualityTrendsLineChart 
            data={qualityTrends}
            className="shadow-xl hover:shadow-2xl transition-shadow border-0 bg-gradient-to-br from-card to-card/50"
          />

          {/* Problemas - Pie Chart */}
          <DataIssuesPieChart 
            data={dataIssues}
            className="shadow-xl hover:shadow-2xl transition-shadow border-0 bg-gradient-to-br from-card to-card/50"
          />
        </div>

        {/* 🎯 ANÁLISIS AVANZADO */}
        <div className={`grid gap-6 transition-all duration-300 ${
          isFullScreen 
            ? 'grid-cols-1 lg:grid-cols-2' 
            : isSidebarExpanded 
              ? 'md:grid-cols-1 lg:grid-cols-2' 
              : 'md:grid-cols-1 lg:grid-cols-2'
        }`}>
          {/* Radar de Calidad */}
          <DataQualityRadarChart 
            data={dataQualityRadar}
            className="shadow-xl hover:shadow-2xl transition-shadow border-0 bg-gradient-to-br from-card to-card/50"
          />

          {/* Alertas Ejecutivas */}
          <Card className="shadow-xl hover:shadow-2xl transition-shadow border-0 bg-gradient-to-br from-card to-card/50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-orange-500" />
                Alertas Ejecutivas
              </CardTitle>
              <CardDescription>
                Notificaciones importantes y acciones requeridas
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {alertasEjecutivas.map((alerta, index) => (
                <div key={index} className={`p-4 rounded-lg border-l-4 ${
                  alerta.tipo === 'highlight' 
                    ? 'border-green-500 bg-green-50 dark:bg-green-950/20' 
                    : 'border-orange-500 bg-orange-50 dark:bg-orange-950/20'
                }`}>
                  <div className="flex items-start justify-between mb-2">
                    <p className="font-medium text-sm">{alerta.mensaje}</p>
                    <Badge variant={alerta.prioridad === 'Alta' ? 'destructive' : 'secondary'} className="text-xs">
                      {alerta.prioridad}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">{alerta.accion}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {alerta.tipo === 'highlight' ? (
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      ) : (
                        <AlertTriangle className="h-4 w-4 text-orange-500" />
                      )}
                      <span className="text-xs font-medium">
                        {alerta.tipo === 'highlight' ? 'Éxito' : 'Requiere Atención'}
                      </span>
                    </div>
                    <Button variant="ghost" size="sm" className="text-xs">
                      Ver detalles
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* 📋 RESUMEN EJECUTIVO */}
        <Card className="shadow-xl hover:shadow-2xl transition-shadow border-0 bg-gradient-to-br from-card to-card/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5 text-blue-500" />
              Resumen Ejecutivo - DataQuality BI
            </CardTitle>
            <CardDescription>
              Estado general de la plataforma y métricas de negocio
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className={`grid gap-6 ${
              isFullScreen ? 'md:grid-cols-2 lg:grid-cols-4' : 'md:grid-cols-2 lg:grid-cols-4'
            }`}>
              <div className="text-center p-4 bg-muted/20 rounded-lg">
                <p className="text-2xl font-bold text-blue-600">{formatCurrency(businessMetrics.monthlyRevenue)}</p>
                <p className="text-sm text-muted-foreground">Ingresos Mensuales</p>
              </div>
              <div className="text-center p-4 bg-muted/20 rounded-lg">
                <p className="text-2xl font-bold text-green-600">{businessMetrics.activeClients}</p>
                <p className="text-sm text-muted-foreground">Clientes Activos</p>
              </div>
              <div className="text-center p-4 bg-muted/20 rounded-lg">
                <p className="text-2xl font-bold text-purple-600">{businessMetrics.recordsProcessed.toLocaleString('es-CL')}</p>
                <p className="text-sm text-muted-foreground">Registros Procesados</p>
              </div>
              <div className="text-center p-4 bg-muted/20 rounded-lg">
                <p className="text-2xl font-bold text-orange-600">+{businessMetrics.qualityImprovementPercent}%</p>
                <p className="text-sm text-muted-foreground">Mejora en Calidad</p>
              </div>
            </div>
            <div className="mt-6 p-4 bg-gradient-to-r from-blue-50 to-green-50 dark:from-blue-950/20 dark:to-green-950/20 rounded-lg">
              <div className="flex items-center gap-3">
                <CheckCircle className="h-6 w-6 text-green-500" />
                <div>
                  <p className="font-medium">¡Transformación Exitosa!</p>
                  <p className="text-sm text-muted-foreground">
                    Su PYME ha logrado transformar datos caóticos en insights profesionales. 
                    Calidad de datos mejorada en {businessMetrics.qualityImprovementPercent}% 
                    y {businessMetrics.alertsResolved}% de alertas resueltas exitosamente.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}