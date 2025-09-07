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
  const [selectedPeriod, setSelectedPeriod] = React.useState('current');

  return (
    <div className="flex flex-col space-y-6 p-6">
      
      {/* 📊 DASHBOARD HEADER PROFESIONAL */}
      <div className="border-b pb-6">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h2 className="text-3xl font-bold tracking-tight">Dashboard Ejecutivo</h2>
            <p className="text-muted-foreground">
              {infoEmpresa.nombre} - Análisis de desempeño empresarial
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Exportar
            </Button>
            <Button variant="outline" size="sm">
              <Share2 className="h-4 w-4 mr-2" />
              Compartir
            </Button>
          </div>
        </div>
      </div>

      {/* 📈 KPIs PRINCIPALES EN GRID PROFESIONAL */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {kpisPYME.slice(0, 4).map((kpi, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {kpi.titulo}
              </CardTitle>
              <div className="h-4 w-4 text-muted-foreground">
                {index === 0 && <DollarSign />}
                {index === 1 && <TrendingUp />}
                {index === 2 && <Users />}
                {index === 3 && <Activity />}
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{kpi.valor}</div>
              <p className="text-xs text-muted-foreground">
                <span className={`inline-flex items-center ${
                  kpi.tendencia === 'up' ? 'text-emerald-600' : 'text-red-600'
                }`}>
                  {kpi.tendencia === 'up' ? (
                    <ArrowUp className="h-3 w-3 mr-1" />
                  ) : (
                    <ArrowDown className="h-3 w-3 mr-1" />
                  )}
                  {kpi.cambio}
                </span>
                {' '}{kpi.descripcion}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 📊 GRÁFICOS PRINCIPALES EN LAYOUT PROFESIONAL */}
      <div className="grid gap-6 md:grid-cols-7">
        
        {/* VENTAS MENSUALES - Ocupa 4 columnas */}
        <div className="md:col-span-4">
          <VentasMensualesAreaChart 
            data={ventasMensualesPYME}
          />
        </div>

        {/* COSTOS POR CATEGORÍA - Ocupa 3 columnas */}
        <div className="md:col-span-3">
          <CostosPorCategoriaPieChart 
            data={costosPorCategoria}
          />
        </div>

      </div>

      {/* 📊 SEGUNDA FILA DE GRÁFICOS */}
      <div className="grid gap-6 md:grid-cols-2">
        
        {/* PRODUCTIVIDAD DEL PERSONAL */}
        <ProductividadPersonalBarChart 
          data={productividadDepartamentos}
        />

        {/* FLUJO DE CAJA */}
        <FlujoCajaLineChart 
          data={flujoCajaSemanal}
        />

      </div>

      {/* 📊 TERCERA FILA CON INDICADORES AVANZADOS */}
      <div className="grid gap-6 md:grid-cols-5">
        
        {/* INDICADORES EMPRESARIALES - Ocupa 3 columnas */}
        <div className="md:col-span-3">
          <IndicadoresEmpresarialesRadarChart 
            data={indicadoresEmpresariales}
          />
        </div>

        {/* SALUD FINANCIERA - Ocupa 2 columnas */}
        <div className="md:col-span-2">
          <SaludFinancieraRadialChart 
            data={saludFinancieraData}
          />
        </div>

      </div>

      {/* 🎯 RESUMEN EJECUTIVO */}
      <div className="grid gap-6 md:grid-cols-2">
        
        {/* LOGROS DESTACADOS */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5 text-emerald-600" />
              Logros Destacados
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {logrosDestacados.map((logro, index) => (
              <div key={index} className="flex items-start space-x-3">
                <CheckCircle className="h-5 w-5 text-emerald-600 mt-0.5" />
                <div>
                  <p className="font-medium">{logro.titulo}</p>
                  <p className="text-sm text-muted-foreground">{logro.descripcion}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* ÁREAS DE MEJORA */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-orange-600" />
              Áreas de Mejora
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {areasMejora.map((area, index) => (
              <div key={index} className="flex items-start space-x-3">
                <AlertTriangle className="h-5 w-5 text-orange-600 mt-0.5" />
                <div>
                  <p className="font-medium">{area.titulo}</p>
                  <p className="text-sm text-muted-foreground">{area.descripcion}</p>
                  <Badge variant="secondary" className="mt-1">
                    {area.prioridad}
                  </Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

      </div>

    </div>
  )
}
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
