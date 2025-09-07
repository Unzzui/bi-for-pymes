"use client"

import * as React from 'react'
import { TrendingUp, AlertTriangle } from "lucide-react"
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts"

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

interface QualityTrendsLineChartProps {
  data: Array<{
    date: string
    timeliness: number
    validity: number
    uniqueness: number
  }>
  title?: string
  description?: string
  className?: string
}

const chartConfig = {
  timeliness: {
    label: "Puntualidad",
    color: "var(--chart-1)",
  },
  validity: {
    label: "Validez",
    color: "var(--chart-2)",
  },
  uniqueness: {
    label: "Unicidad",
    color: "var(--chart-3)",
  },
} satisfies ChartConfig

export function QualityTrendsLineChart({ 
  data, 
  title = "Tendencias de Calidad",
  description = "Métricas avanzadas de calidad de datos",
  className 
}: QualityTrendsLineChartProps) {
  // Calcular promedios
  const avgTimeliness = data.reduce((sum, item) => sum + item.timeliness, 0) / data.length
  const avgValidity = data.reduce((sum, item) => sum + item.validity, 0) / data.length
  const avgUniqueness = data.reduce((sum, item) => sum + item.uniqueness, 0) / data.length

  // Identificar métrica con mayor problema
  const lowestMetric = Math.min(avgTimeliness, avgValidity, avgUniqueness)
  const problemMetric = 
    lowestMetric === avgTimeliness ? 'Puntualidad' :
    lowestMetric === avgValidity ? 'Validez' : 'Unicidad'

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {lowestMetric < 75 && <AlertTriangle className="h-5 w-5 text-orange-500" />}
          {title}
        </CardTitle>
        <CardDescription>
          {description}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="aspect-auto h-[300px] w-full">
          <LineChart
            accessibilityLayer
            data={data}
            margin={{
              left: 12,
              right: 12,
            }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => {
                const date = new Date(value)
                return date.toLocaleDateString('es-CL', { 
                  month: 'short', 
                  day: 'numeric' 
                })
              }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              domain={[0, 100]}
              tickFormatter={(value) => `${value}%`}
            />
            <ChartTooltip
              cursor={false}
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="bg-card border border-border rounded-lg p-3 shadow-lg text-card-foreground">
                      <p className="font-medium text-foreground mb-2">
                        {new Date(label).toLocaleDateString('es-CL', { 
                          weekday: 'long',
                          year: 'numeric', 
                          month: 'long', 
                          day: 'numeric' 
                        })}
                      </p>
                      {payload.map((entry, index) => (
                        <p key={index} className="text-sm text-foreground" style={{ color: entry.color }}>
                          <span className="font-medium">{chartConfig[entry.dataKey as keyof typeof chartConfig]?.label}:</span> {entry.value}%
                        </p>
                      ))}
                    </div>
                  );
                }
                return null;
              }}
            />
            <Line
              dataKey="timeliness"
              type="natural"
              stroke="var(--color-timeliness)"
              strokeWidth={2}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
            <Line
              dataKey="validity"
              type="natural"
              stroke="var(--color-validity)"
              strokeWidth={2}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
            <Line
              dataKey="uniqueness"
              type="natural"
              stroke="var(--color-uniqueness)"
              strokeWidth={2}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col items-start gap-2 text-sm">
        <div className="flex gap-2 leading-none font-medium">
          {lowestMetric < 75 ? (
            <>
              {problemMetric} requiere atención ({lowestMetric.toFixed(1)}%)
              <AlertTriangle className="h-4 w-4 text-orange-500" />
            </>
          ) : (
            <>
              Todas las métricas están en rango saludable
              <TrendingUp className="h-4 w-4 text-green-500" />
            </>
          )}
        </div>
        <div className="text-muted-foreground leading-none">
          Promedios: Puntualidad {avgTimeliness.toFixed(1)}% • Validez {avgValidity.toFixed(1)}% • Unicidad {avgUniqueness.toFixed(1)}%
        </div>
      </CardFooter>
    </Card>
  )
}
