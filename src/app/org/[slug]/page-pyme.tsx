'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useSidebar } from '@/components/ui/sidebar';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Users, 
  ShoppingCart, 
  Package, 
  CreditCard,
  Target,
  Activity,
  AlertTriangle,
  CheckCircle,
  ArrowUp,
  ArrowDown,
  Award,
  Calendar,
  BarChart3,
  Share2,
  Download,
  Maximize2,
  Minimize2,
  Eye,
  EyeOff
} from 'lucide-react';

// 🚀 Importar SOLO componentes shadcn/ui
import {
  VentasMensualesAreaChart,
  ProductividadPersonalBarChart,
  FlujoCajaLineChart,
  CostosPorCategoriaPieChart,
  IndicadoresEmpresarialesRadarChart,
  SaludFinancieraRadialChart
} from '@/components/charts';

// 📊 Importar datos mock para PYME chilena
import {
  ventasMensualesPYME,
  productividadDepartamentos,
  flujoCajaSemanal,
  costosPorCategoria,
  indicadoresEmpresariales,
  saludFinancieraData,
  kpisPYME,
  logrosDestacados,
  areasMejora,
  infoEmpresa
} from '@/services/mock/pyme-dashboard-data';

export default function DashboardPYME() {
  const { state, toggleSidebar } = useSidebar();
  const isSidebarExpanded = state === 'expanded';
  const [isFullScreen, setIsFullScreen] = React.useState(false);

  const toggleFullScreen = () => {
    setIsFullScreen(!isFullScreen);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `Dashboard Ejecutivo - ${infoEmpresa.nombre}`,
        text: 'Revisa nuestros resultados empresariales de Septiembre 2024',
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
      
      {/* 🎯 HEADER EJECUTIVO */}
      <div className={`relative overflow-hidden border rounded-xl bg-gradient-to-br from-card via-card to-muted/20 shadow-lg transition-all duration-300 ${
        isFullScreen ? 'p-4' : 'p-8'
      }`}>
        <div className="relative z-10">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center space-x-3 mb-2">
                <div className="w-12 h-12 bg-gradient-to-br from-foreground/10 to-foreground/5 rounded-xl flex items-center justify-center shadow-sm">
                  <BarChart3 className="h-6 w-6 text-foreground" />
                </div>
                <div>
                  <h1 className={`font-bold tracking-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent ${
                    isFullScreen ? 'text-2xl' : 'text-4xl'
                  }`}>
                    Dashboard Ejecutivo PYME
                  </h1>
                </div>
              </div>
              <p className={`font-medium text-muted-foreground ${
                isFullScreen ? 'text-lg mt-1' : 'text-xl mt-3'
              }`}>{infoEmpresa.nombre} - {infoEmpresa.rubro}</p>
              <div className="flex items-center space-x-3 mt-2">
                <Badge variant="secondary" className="font-medium">Septiembre 2024</Badge>
                <div className="w-1 h-1 bg-muted-foreground rounded-full"></div>
                <p className="text-sm text-muted-foreground">
                  {infoEmpresa.tipo} • {infoEmpresa.empleados} empleados • {infoEmpresa.ubicacion}
                </p>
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
                <p className="text-sm font-semibold">Hace 5 minutos</p>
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

      <div className={`space-y-8 ${
        isFullScreen ? 'space-y-6' : 'space-y-8'
      }`}>

        {/* 📊 GRÁFICOS PRINCIPALES - 100% SHADCN/UI */}
        <div className={`grid gap-6 transition-all duration-300 ${
          isFullScreen 
            ? 'grid-cols-1 lg:grid-cols-2' 
            : isSidebarExpanded 
              ? 'md:grid-cols-2 lg:grid-cols-3' 
              : 'md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
        }`}>
          
          {/* Ventas Mensuales - Area Chart */}
          <VentasMensualesAreaChart 
            data={ventasMensualesPYME}
            className={`shadow-xl hover:shadow-2xl transition-shadow border-0 bg-gradient-to-br from-card to-card/50 ${
              isFullScreen ? 'col-span-1 lg:col-span-2' : 'md:col-span-2'
            }`}
          />

          {/* Costos por Categoría - Pie Chart */}
          <CostosPorCategoriaPieChart 
            data={costosPorCategoria}
            className="shadow-xl hover:shadow-2xl transition-shadow border-0 bg-gradient-to-br from-card to-card/50"
          />

          {/* Flujo de Caja - Line Chart */}
          <FlujoCajaLineChart 
            data={flujoCajaSemanal}
            className="shadow-xl hover:shadow-2xl transition-shadow border-0 bg-gradient-to-br from-card to-card/50"
          />
        </div>

        {/* 🎯 INDICADORES EJECUTIVOS */}
        <div className={`grid gap-6 ${
          isFullScreen 
            ? 'grid-cols-2 lg:grid-cols-3' 
            : 'md:grid-cols-3'
        }`}>
          
          {/* Salud Financiera - Radial Chart */}
          <SaludFinancieraRadialChart 
            data={saludFinancieraData}
            className="shadow-xl hover:shadow-2xl transition-shadow border-0 bg-gradient-to-br from-card to-card/50"
          />

          {/* Productividad Personal - Bar Chart */}
          <ProductividadPersonalBarChart 
            data={productividadDepartamentos}
            className="shadow-xl hover:shadow-2xl transition-shadow border-0 bg-gradient-to-br from-card to-card/50"
          />

          {/* Indicadores Empresariales - Radar Chart */}
          <IndicadoresEmpresarialesRadarChart 
            data={indicadoresEmpresariales}
            className="shadow-xl hover:shadow-2xl transition-shadow border-0 bg-gradient-to-br from-card to-card/50"
          />
        </div>

        {/* 📈 KPIS PRINCIPALES */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {kpisPYME.map((kpi, index) => {
            const iconMap = {
              'Facturación Mensual': DollarSign,
              'Margen Bruto': TrendingUp,
              'Clientes Activos': Users,
              'Órdenes Procesadas': Package,
              'Flujo de Caja': CreditCard,
              'ROI Marketing': Target
            };
            
            const Icon = iconMap[kpi.titulo as keyof typeof iconMap] || Activity;
            
            return (
              <Card key={index} className="group hover:shadow-lg transition-all duration-300 border-0 bg-gradient-to-br from-card to-muted/20 hover:scale-[1.02]">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                  <CardTitle className="text-sm font-medium">
                    {kpi.titulo}
                  </CardTitle>
                  <div className="w-10 h-10 bg-gradient-to-br from-foreground/10 to-foreground/5 rounded-lg flex items-center justify-center group-hover:from-foreground/15 group-hover:to-foreground/8 transition-colors">
                    <Icon className="h-5 w-5 text-foreground" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold mb-2">{kpi.valor}</div>
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-muted-foreground flex items-center">
                      {kpi.tendencia === 'up' ? (
                        <div className="w-6 h-6 bg-emerald-50 dark:bg-emerald-950/20 rounded-full flex items-center justify-center mr-2">
                          <TrendingUp className="h-3 w-3 text-emerald-600" />
                        </div>
                      ) : (
                        <div className="w-6 h-6 bg-red-50 dark:bg-red-950/20 rounded-full flex items-center justify-center mr-2">
                          <TrendingDown className="h-3 w-3 text-red-600" />
                        </div>
                      )}
                      <span className="font-medium">{kpi.cambio}</span>
                    </p>
                    <Badge variant="secondary" className="text-xs">
                      {kpi.descripcion}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* 🎖️ RESUMEN EJECUTIVO */}
        <Card className="shadow-xl border-0 bg-gradient-to-br from-card to-muted/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5 text-yellow-500" />
              Resumen Ejecutivo - Septiembre 2024
            </CardTitle>
            <CardDescription>
              Principales logros y áreas de oportunidad para {infoEmpresa.nombre}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-3">
                <h4 className="font-semibold text-green-600 flex items-center gap-2">
                  <CheckCircle className="h-4 w-4" />
                  Logros Destacados
                </h4>
                <ul className="space-y-2 text-sm">
                  {logrosDestacados.map((logro, index) => (
                    <li key={index} className="flex items-center gap-2">
                      <ArrowUp className="h-3 w-3 text-green-500" />
                      {logro}
                    </li>
                  ))}
                </ul>
              </div>
              
              <div className="space-y-3">
                <h4 className="font-semibold text-orange-600 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  Áreas de Mejora
                </h4>
                <ul className="space-y-2 text-sm">
                  {areasMejora.slice(0, 2).map((area, index) => (
                    <li key={index} className="flex items-center gap-2">
                      <ArrowDown className="h-3 w-3 text-orange-500" />
                      {area}
                    </li>
                  ))}
                  {areasMejora.slice(2).map((area, index) => (
                    <li key={index + 2} className="flex items-center gap-2">
                      {index === 0 ? (
                        <Calendar className="h-3 w-3 text-blue-500" />
                      ) : (
                        <Target className="h-3 w-3 text-purple-500" />
                      )}
                      {area}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
