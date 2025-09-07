"use client"

import * as React from 'react'
import { TrendingUp, Shield } from "lucide-react"
import { PolarAngleAxis, PolarGrid, Radar, RadarChart } from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"

interface DataQualityRadarChartProps {
  data: Array<{
    dimension: string
    current_score: number
    target_score: number
    industry_avg: number
  }>
  title?: string
  description?: string
  className?: string
}

const chartConfig = {
  current_score: {
    label: "Puntuación Actual",
    color: "var(--chart-1)",
  },
  target_score: {
    label: "Meta",
    color: "var(--chart-2)",
  },
  industry_avg: {
    label: "Promedio Industria",
    color: "var(--chart-3)",
  },
} satisfies ChartConfig

export function DataQualityRadarChart({ 
  data, 
  title = "Radar de Calidad de Datos",
  description = "Comparativa de métricas vs metas e industria",
  className 
}: DataQualityRadarChartProps) {
  
  const avgCurrentScore = data.reduce((sum, item) => sum + item.current_score, 0) / data.length
  const avgTargetScore = data.reduce((sum, item) => sum + item.target_score, 0) / data.length
  const meetsTarget = data.filter(item => item.current_score >= item.target_score).length
  
  const formatDimension = (dimension: string) => {
    const dimensions: { [key: string]: string } = {
      'completeness': 'Completitud',
      'accuracy': 'Precisión',
      'consistency': 'Consistencia',
      'timeliness': 'Puntualidad',
      'validity': 'Validez',
      'uniqueness': 'Unicidad'
    }
    return dimensions[dimension] || dimension
  }

  return (
    <Card className={className}>
      <CardHeader className="items-center pb-4">
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-blue-500" />
          {title}
        </CardTitle>
        <CardDescription>
          {description}
        </CardDescription>
      </CardHeader>
      <CardContent className="pb-0">
        <ChartContainer
          config={chartConfig}
          className="mx-auto aspect-square max-h-[300px]"
        >
          <RadarChart data={data}>
            <ChartTooltip 
              cursor={false} 
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  const item = data.find(d => d.dimension === label)
                  return (
                    <div className="bg-card border border-border rounded-lg p-3 shadow-lg text-card-foreground">
                      <p className="font-medium text-foreground mb-2">
                        {formatDimension(label)}
                      </p>
                      <div className="space-y-1">
                        <p className="text-sm text-foreground">
                          <span className="font-medium">Actual:</span> {item?.current_score}%
                        </p>
                        <p className="text-sm text-foreground">
                          <span className="font-medium">Meta:</span> {item?.target_score}%
                        </p>
                        <p className="text-sm text-foreground">
                          <span className="font-medium">Industria:</span> {item?.industry_avg}%
                        </p>
                        <p className="text-sm">
                          <span className="font-medium">Estado:</span>
                          <span className={`ml-1 ${
                            (item?.current_score || 0) >= (item?.target_score || 0) 
                              ? 'text-green-500' 
                              : 'text-orange-500'
                          }`}>
                            {(item?.current_score || 0) >= (item?.target_score || 0) 
                              ? 'Meta alcanzada' 
                              : 'Por debajo de meta'}
                          </span>
                        </p>
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />
            <PolarAngleAxis 
              dataKey="dimension" 
              tickFormatter={formatDimension}
              className="text-xs"
            />
            <PolarGrid 
              gridType="polygon"
              radialLines={true}
            />
            <Radar
              dataKey="current_score"
              stroke="var(--color-current_score)"
              fill="var(--color-current_score)"
              fillOpacity={0.3}
              strokeWidth={2}
              dot={{ r: 4, fill: "var(--color-current_score)" }}
            />
            <Radar
              dataKey="target_score"
              stroke="var(--color-target_score)"
              fill="transparent"
              strokeWidth={2}
              strokeDasharray="5 5"
              dot={{ r: 3, fill: "var(--color-target_score)" }}
            />
            <Radar
              dataKey="industry_avg"
              stroke="var(--color-industry_avg)"
              fill="transparent"
              strokeWidth={1}
              strokeDasharray="2 2"
              dot={{ r: 2, fill: "var(--color-industry_avg)" }}
            />
          </RadarChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col gap-2 text-sm">
        <div className="flex items-center gap-2 leading-none font-medium">
          {meetsTarget === data.length ? (
            <>
              ¡Todas las metas cumplidas! ({avgCurrentScore.toFixed(1)}% promedio)
              <TrendingUp className="h-4 w-4 text-green-500" />
            </>
          ) : (
            <>
              {meetsTarget}/{data.length} metas cumplidas ({avgCurrentScore.toFixed(1)}% promedio)
              <TrendingUp className="h-4 w-4 text-orange-500" />
            </>
          )}
        </div>
        <div className="text-muted-foreground leading-none">
          Meta promedio: {avgTargetScore.toFixed(1)}% • {data.length} dimensiones evaluadas
        </div>
      </CardFooter>
    </Card>
  )
}
