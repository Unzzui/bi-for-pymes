"use client"

import * as React from "react"
import { UniversalChart, useChartState, ChartTypeId } from "./universal-chart"

interface EditableChartWrapperProps {
  chart: {
    type: string
    data: any[]
    title: string
    description?: string
    variant?: string
  }
  onChartChange?: (chartId: string, type: ChartTypeId, variant: string, config: any) => void
  chartId?: string
}

export function EditableChartWrapper({ 
  chart, 
  onChartChange,
  chartId = 'default'
}: EditableChartWrapperProps) {
  // Determinar tipo de gráfico válido
  const getValidChartType = (type: string): ChartTypeId => {
    switch (type?.toLowerCase()) {
      case 'line':
      case 'area':
        return 'line'
      case 'bar':
        return 'bar'
      case 'pie':
      case 'donut':
        return 'pie'
      case 'radar':
        return 'radar'
      case 'radial':
      case 'gauge':
        return 'radial'
      default:
        return 'bar'
    }
  }

  const validChartType = getValidChartType(chart.type)
  const chartState = useChartState(validChartType, chart.variant)

  const handleChartChange = React.useCallback((
    type: ChartTypeId,
    variant: string,
    config: any
  ) => {
    chartState.handleChartChange(type, variant, config)
    onChartChange?.(chartId, type, variant, config)
    
    // Log para debugging
    console.log('📊 Chart changed:', { 
      chartId,
      oldType: chart.type,
      newType: type, 
      variant, 
      config,
      dataLength: chart.data?.length || 0
    })
  }, [chartState, onChartChange, chartId, chart.type, chart.data?.length])

  // Si no hay datos, mostrar placeholder
  if (!chart.data || !Array.isArray(chart.data) || chart.data.length === 0) {
    return (
      <div className="h-full flex items-center justify-center bg-muted/20 rounded-lg border border-dashed">
        <div className="text-center">
          <p className="text-muted-foreground mb-2">No hay datos disponibles</p>
          <p className="text-xs text-muted-foreground">
            {chart.title} • {chart.type?.toUpperCase()}
          </p>
        </div>
      </div>
    )
  }

  return (
    <UniversalChart
      data={chart.data}
      chartType={chartState.chartType}
      chartVariant={chartState.chartVariant}
      component={chartState.component}
      title={chart.title}
      description={chart.description || ""}
      className="h-full"
      editable={true}
      onChartChange={handleChartChange}
      chartProps={{
        // Props adicionales específicos por tipo
        ...(validChartType === 'pie' && {
          innerRadius: 60,
          outerRadius: 100
        }),
        ...(validChartType === 'line' && {
          strokeWidth: 2,
          dot: false
        })
      }}
    />
  )
}