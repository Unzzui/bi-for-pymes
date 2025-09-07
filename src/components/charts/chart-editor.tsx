"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { 
  BarChart3, 
  LineChart, 
  PieChart, 
  AreaChart,
  Radar,
  Settings,
  Gauge
} from "lucide-react"

// Tipos de gráficos disponibles con sus características
export const CHART_TYPES = {
  line: {
    id: 'line',
    name: 'Línea',
    icon: LineChart,
    description: 'Ideal para mostrar tendencias temporales',
    dataRequirements: ['temporal', 'numeric'],
    variants: [
      { id: 'line-default', name: 'Línea Simple', component: 'LineChart' },
      { id: 'line-multiple', name: 'Múltiples Líneas', component: 'LineChart' },
      { id: 'line-dots', name: 'Línea con Puntos', component: 'LineChart' },
      { id: 'line-step', name: 'Línea Escalonada', component: 'LineChart' },
    ]
  },
  bar: {
    id: 'bar',
    name: 'Barras',
    icon: BarChart3,
    description: 'Perfecto para comparar categorías',
    dataRequirements: ['categorical', 'numeric'],
    variants: [
      { id: 'bar-default', name: 'Barras Simples', component: 'BarChart' },
      { id: 'bar-stacked', name: 'Barras Apiladas', component: 'BarChart' },
      { id: 'bar-horizontal', name: 'Barras Horizontales', component: 'BarChart' },
      { id: 'bar-multiple', name: 'Barras Múltiples', component: 'BarChart' },
    ]
  },
  pie: {
    id: 'pie',
    name: 'Circular',
    icon: PieChart,
    description: 'Excelente para mostrar proporciones',
    dataRequirements: ['categorical', 'numeric'],
    variants: [
      { id: 'pie-simple', name: 'Circular Simple', component: 'PieChart' },
      { id: 'pie-donut', name: 'Dona', component: 'PieChart' },
      { id: 'pie-interactive', name: 'Interactivo', component: 'PieChart' },
      { id: 'pie-label', name: 'Con Etiquetas', component: 'PieChart' },
    ]
  },
  area: {
    id: 'area',
    name: 'Área',
    icon: AreaChart,
    description: 'Muestra volumen y tendencias',
    dataRequirements: ['temporal', 'numeric'],
    variants: [
      { id: 'area-default', name: 'Área Simple', component: 'AreaChart' },
      { id: 'area-stacked', name: 'Área Apilada', component: 'AreaChart' },
      { id: 'area-gradient', name: 'Con Gradiente', component: 'AreaChart' },
      { id: 'area-step', name: 'Área Escalonada', component: 'AreaChart' },
    ]
  },
  radar: {
    id: 'radar',
    name: 'Radar',
    icon: Radar,
    description: 'Ideal para métricas multidimensionales',
    dataRequirements: ['multidimensional', 'numeric'],
    variants: [
      { id: 'radar-default', name: 'Radar Simple', component: 'RadarChart' },
      { id: 'radar-multiple', name: 'Radar Múltiple', component: 'RadarChart' },
      { id: 'radar-grid-fill', name: 'Con Relleno', component: 'RadarChart' },
    ]
  },
  radial: {
    id: 'radial',
    name: 'Radial',
    icon: Gauge,
    description: 'Perfecto para KPIs y scores',
    dataRequirements: ['single-metric'],
    variants: [
      { id: 'radial-simple', name: 'Radial Simple', component: 'RadialChart' },
      { id: 'radial-stacked', name: 'Radial Apilado', component: 'RadialChart' },
      { id: 'radial-text', name: 'Con Texto Central', component: 'RadialChart' },
    ]
  }
} as const

export type ChartTypeId = keyof typeof CHART_TYPES
export type ChartVariant = typeof CHART_TYPES[ChartTypeId]['variants'][number]

interface ChartEditorProps {
  currentChartType: ChartTypeId
  currentVariant?: string
  data: any[]
  onChartChange: (type: ChartTypeId, variant: string, config: any) => void
  dataCompatibility?: {
    temporal?: boolean
    categorical?: boolean
    numeric?: boolean
    multidimensional?: boolean
  }
  children: React.ReactNode
}

export function ChartEditor({
  currentChartType,
  currentVariant,
  data,
  onChartChange,
  dataCompatibility,
  children
}: ChartEditorProps) {
  const [selectedType, setSelectedType] = React.useState<ChartTypeId>(currentChartType)
  const [selectedVariant, setSelectedVariant] = React.useState(currentVariant || '')
  const [open, setOpen] = React.useState(false)

  // Determinar compatibilidad de datos automáticamente si no se proporciona
  const autoDetectCompatibility = React.useMemo(() => {
    if (dataCompatibility) return dataCompatibility
    
    // Análisis básico de los datos
    const hasTemporalData = data.some(item => 
      Object.keys(item).some(key => 
        key.toLowerCase().includes('mes') || 
        key.toLowerCase().includes('month') || 
        key.toLowerCase().includes('period') ||
        key.toLowerCase().includes('fecha') ||
        key.toLowerCase().includes('date')
      )
    )
    
    const hasNumericalData = data.some(item =>
      Object.values(item).some(value => typeof value === 'number')
    )
    
    const hasCategoricalData = data.some(item =>
      Object.keys(item).some(key => 
        key.toLowerCase().includes('categoria') ||
        key.toLowerCase().includes('category') ||
        key.toLowerCase().includes('tipo') ||
        key.toLowerCase().includes('type')
      )
    )

    return {
      temporal: hasTemporalData,
      categorical: hasCategoricalData,
      numeric: hasNumericalData,
      multidimensional: Object.keys(data[0] || {}).length > 2
    }
  }, [data, dataCompatibility])

  // Filtrar tipos de gráfico compatibles
  const compatibleChartTypes = React.useMemo(() => {
    return Object.entries(CHART_TYPES).filter(([_, chartType]) => {
      return chartType.dataRequirements.some(req => {
        switch (req) {
          case 'temporal':
            return autoDetectCompatibility.temporal
          case 'categorical':
            return autoDetectCompatibility.categorical
          case 'numeric':
            return autoDetectCompatibility.numeric
          case 'multidimensional':
            return autoDetectCompatibility.multidimensional
          case 'single-metric':
            return autoDetectCompatibility.numeric
          default:
            return false
        }
      })
    })
  }, [autoDetectCompatibility])

  const handleApplyChanges = () => {
    const chartType = CHART_TYPES[selectedType]
    const variant = chartType.variants.find(v => v.id === selectedVariant)
    
    if (variant) {
      onChartChange(selectedType, selectedVariant, {
        component: variant.component,
        variant: variant.id,
        name: variant.name
      })
    }
    
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <div className="relative group">
        {children}
        <DialogTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-background/80 backdrop-blur-sm"
          >
            <Settings className="h-4 w-4" />
          </Button>
        </DialogTrigger>
      </div>
      
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Editar Gráfico</DialogTitle>
          <DialogDescription>
            Selecciona el tipo de gráfico que mejor represente tus datos
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-6">
          {/* Información de compatibilidad */}
          <div className="flex gap-2 flex-wrap">
            <span className="text-sm font-medium">Datos detectados:</span>
            {autoDetectCompatibility.temporal && (
              <Badge variant="secondary">Temporal</Badge>
            )}
            {autoDetectCompatibility.categorical && (
              <Badge variant="secondary">Categórico</Badge>
            )}
            {autoDetectCompatibility.numeric && (
              <Badge variant="secondary">Numérico</Badge>
            )}
            {autoDetectCompatibility.multidimensional && (
              <Badge variant="secondary">Multidimensional</Badge>
            )}
          </div>

          {/* Selector de tipo de gráfico */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {compatibleChartTypes.map(([typeId, chartType]) => {
              const Icon = chartType.icon
              const isSelected = selectedType === typeId
              
              return (
                <Card
                  key={typeId}
                  className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                    isSelected 
                      ? 'ring-2 ring-primary shadow-md' 
                      : 'hover:ring-1 hover:ring-primary/50'
                  }`}
                  onClick={() => {
                    setSelectedType(typeId as ChartTypeId)
                    setSelectedVariant(chartType.variants[0].id)
                  }}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-2">
                      <Icon className="h-5 w-5" />
                      <CardTitle className="text-base">{chartType.name}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <p className="text-sm text-muted-foreground">
                      {chartType.description}
                    </p>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          {/* Selector de variante */}
          {selectedType && (
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Estilo del gráfico
                </label>
                <Select value={selectedVariant} onValueChange={setSelectedVariant}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Selecciona un estilo" />
                  </SelectTrigger>
                  <SelectContent>
                    {CHART_TYPES[selectedType].variants.map((variant) => (
                      <SelectItem key={variant.id} value={variant.id}>
                        {variant.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {/* Vista previa de datos */}
          <div className="space-y-2">
            <h4 className="font-medium text-sm">Vista previa de datos:</h4>
            <div className="bg-muted rounded-lg p-3 text-xs">
              <pre className="whitespace-pre-wrap">
                {JSON.stringify(data.slice(0, 3), null, 2)}
              </pre>
              {data.length > 3 && (
                <p className="mt-2 text-muted-foreground">
                  ... y {data.length - 3} registros más
                </p>
              )}
            </div>
          </div>

          {/* Botones de acción */}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button 
              onClick={handleApplyChanges}
              disabled={!selectedType || !selectedVariant}
            >
              Aplicar cambios
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}