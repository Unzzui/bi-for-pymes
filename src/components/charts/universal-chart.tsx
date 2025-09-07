"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import { ChartEditor, ChartTypeId } from "./chart-editor"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { analyzeData, transformDataWithMappings } from "@/lib/smart-data-analyzer"

// Importaciones dinámicas para evitar problemas de SSR
const SmartLineChart = dynamic(() => import("./smart-line-chart").then(mod => ({ default: mod.SmartLineChart })), {
  loading: () => <ChartSkeleton />,
  ssr: false
})

const SmartBarChart = dynamic(() => import("./smart-bar-chart").then(mod => ({ default: mod.SmartBarChart })), {
  loading: () => <ChartSkeleton />,
  ssr: false
})

const SmartPieChart = dynamic(() => import("./smart-pie-chart").then(mod => ({ default: mod.SmartPieChart })), {
  loading: () => <ChartSkeleton />,
  ssr: false
})

const LineChart = dynamic(() => import("./LineChart").then(mod => ({ default: mod.LineChart })), {
  loading: () => <ChartSkeleton />,
  ssr: false
})

const BarChart = dynamic(() => import("./BarChart").then(mod => ({ default: mod.BarChart })), {
  loading: () => <ChartSkeleton />,
  ssr: false
})

const PieChart = dynamic(() => import("./PieChart").then(mod => ({ default: mod.PieChart })), {
  loading: () => <ChartSkeleton />,
  ssr: false
})

const AreaChart = dynamic(() => import("./AreaChart").then(mod => ({ default: mod.AreaChart })), {
  loading: () => <ChartSkeleton />,
  ssr: false
})

// Componentes específicos del dominio
const VentasMensualesAreaChart = dynamic(() => 
  import("./ventas-mensuales-area-chart").then(mod => ({ default: mod.VentasMensualesAreaChart })), {
  loading: () => <ChartSkeleton />,
  ssr: false
})

const VentasCategoriaPieChart = dynamic(() => 
  import("./ventas-categoria-pie-chart").then(mod => ({ default: mod.VentasCategoriaPieChart })), {
  loading: () => <ChartSkeleton />,
  ssr: false
})

const CostosCategoriaPieChart = dynamic(() => 
  import("./costos-categoria-pie-chart").then(mod => ({ default: mod.CostosPorCategoriaPieChart })), {
  loading: () => <ChartSkeleton />,
  ssr: false
})

const ProductividadPersonalBarChart = dynamic(() => 
  import("./productividad-personal-bar-chart").then(mod => ({ default: mod.ProductividadPersonalBarChart })), {
  loading: () => <ChartSkeleton />,
  ssr: false
})

const FlujoCajaLineChart = dynamic(() => 
  import("./flujo-caja-line-chart").then(mod => ({ default: mod.FlujoCajaLineChart })), {
  loading: () => <ChartSkeleton />,
  ssr: false
})

function ChartSkeleton() {
  return (
    <Card className="h-full">
      <CardHeader>
        <Skeleton className="h-6 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-64 w-full" />
      </CardContent>
    </Card>
  )
}

// Mapeo de componentes
const CHART_COMPONENTS = {
  // Genéricos inteligentes
  'SmartLineChart': SmartLineChart,
  'SmartBarChart': SmartBarChart,
  'SmartPieChart': SmartPieChart,
  'LineChart': LineChart,
  'BarChart': BarChart,
  'PieChart': PieChart,
  'AreaChart': AreaChart,
  'RadarChart': React.lazy(() => import("./data-quality-radar-chart").then(mod => ({ default: mod.DataQualityRadarChart }))),
  'RadialChart': React.lazy(() => import("./overall-score-radial-chart").then(mod => ({ default: mod.OverallScoreRadialChart }))),
  
  // Específicos del dominio
  'VentasMensualesAreaChart': VentasMensualesAreaChart,
  'VentasCategoriaPieChart': VentasCategoriaPieChart,
  'CostosCategoriaPieChart': CostosCategoriaPieChart,
  'ProductividadPersonalBarChart': ProductividadPersonalBarChart,
  'FlujoCajaLineChart': FlujoCajaLineChart,
} as const

export type ChartComponentType = keyof typeof CHART_COMPONENTS

interface UniversalChartProps {
  // Datos del gráfico
  data: any[]
  
  // Configuración del gráfico
  chartType: ChartTypeId
  chartVariant?: string
  component?: ChartComponentType
  
  // Metadatos
  title?: string
  description?: string
  className?: string
  
  // Configuración de edición
  editable?: boolean
  onChartChange?: (type: ChartTypeId, variant: string, config: any) => void
  
  // Props específicas por tipo de gráfico
  chartProps?: Record<string, any>
}

export function UniversalChart({
  data,
  chartType,
  chartVariant,
  component,
  title,
  description,
  className,
  editable = true,
  onChartChange,
  chartProps = {}
}: UniversalChartProps) {
  // Determinar componente a usar
  const componentToUse = component || getDefaultComponentForType(chartType)
  const ChartComponent = CHART_COMPONENTS[componentToUse]
  
  // Transformar datos según el tipo de gráfico
  const transformedData = React.useMemo(() => {
    return transformDataForChart(data, chartType, chartVariant)
  }, [data, chartType, chartVariant])

  // Props comunes para todos los gráficos
  const commonProps = {
    data: transformedData,
    title,
    description,
    className,
    ...chartProps
  }

  if (!ChartComponent) {
    return (
      <Card className="h-full">
        <CardHeader>
          <CardTitle>{title || "Gráfico no disponible"}</CardTitle>
          <CardDescription>
            El componente {componentToUse} no está disponible
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-64 text-muted-foreground">
            Componente no encontrado
          </div>
        </CardContent>
      </Card>
    )
  }

  const chartElement = React.createElement(ChartComponent, commonProps)

  // Si es editable, envolver con ChartEditor
  if (editable && onChartChange) {
    return (
      <ChartEditor
        currentChartType={chartType}
        currentVariant={chartVariant}
        data={data}
        onChartChange={onChartChange}
      >
        {chartElement}
      </ChartEditor>
    )
  }

  return chartElement
}

// Función para obtener el componente por defecto según el tipo
function getDefaultComponentForType(chartType: ChartTypeId): ChartComponentType {
  switch (chartType) {
    case 'line':
      return 'SmartLineChart'  // Usar versión inteligente
    case 'bar':
      return 'SmartBarChart'   // Usar versión inteligente
    case 'pie':
      return 'SmartPieChart'   // Usar versión inteligente
    case 'area':
      return 'AreaChart'
    case 'radar':
      return 'RadarChart'
    case 'radial':
      return 'RadialChart'
    default:
      return 'SmartBarChart'   // Usar versión inteligente por defecto
  }
}

// Función para transformar datos según el tipo de gráfico usando análisis inteligente
function transformDataForChart(data: any[], chartType: ChartTypeId, variant?: string) {
  if (!data || data.length === 0) return []

  // Para componentes Smart, no necesitamos transformar - ellos manejan su propia inteligencia
  if (chartType === 'line' || chartType === 'bar' || chartType === 'pie') {
    console.log('🧠 Using Smart Component - no transformation needed:', { 
      chartType, 
      originalData: data.slice(0, 2) 
    })
    return data
  }

  // Para otros tipos de gráficos, usar transformación inteligente
  const analysis = analyzeData(data)
  const mappings = analysis.recommendedMappings

  console.log('🧠 Smart Analysis for non-smart components:', { analysis, mappings, originalData: data.slice(0, 2) })
    
  switch (chartType) {
    case 'area':
      // Para área, usar mapeo similar a line
      return data.map(item => {
        const transformed: any = { ...item }
        
        if (mappings.period && item[mappings.period] != null) {
          transformed.date = String(item[mappings.period])
          transformed.x = String(item[mappings.period])
        }
        
        if (mappings.value && item[mappings.value] != null) {
          transformed.value = Number(item[mappings.value])
          transformed.y = Number(item[mappings.value])
        }
        
        return transformed
      })
    
    case 'radar':
      // Para radar, convertir a estructura específica
      if (data[0] && typeof data[0] === 'object') {
        const numericFields = analysis.numericFields.map(f => f.field)
        
        if (numericFields.length > 1) {
          return numericFields.map(field => ({
            subject: field.charAt(0).toUpperCase() + field.slice(1).replace(/_/g, ' '),
            value: Number(data[0][field]) || 0,
            fullMark: Math.max(...data.map(item => Number(item[field]) || 0)) * 1.2
          }))
        } else if (numericFields.length === 1) {
          return data.map(item => ({
            subject: String(item[mappings.category || Object.keys(item)[0]]),
            value: Number(item[numericFields[0]]) || 0,
            fullMark: Math.max(...data.map(d => Number(d[numericFields[0]]) || 0)) * 1.2
          }))
        }
      }
      return data
    
    default:
      return transformDataWithMappings(data, mappings, 'recharts')
  }
}

// Hook para gestionar estado de gráficos
export function useChartState(initialType: ChartTypeId, initialVariant?: string) {
  const [chartType, setChartType] = React.useState<ChartTypeId>(initialType)
  const [chartVariant, setChartVariant] = React.useState(initialVariant)
  const [component, setComponent] = React.useState<ChartComponentType>()

  const handleChartChange = React.useCallback((
    newType: ChartTypeId, 
    newVariant: string, 
    config: any
  ) => {
    setChartType(newType)
    setChartVariant(newVariant)
    setComponent(config.component as ChartComponentType)
  }, [])

  return {
    chartType,
    chartVariant,
    component,
    handleChartChange
  }
}