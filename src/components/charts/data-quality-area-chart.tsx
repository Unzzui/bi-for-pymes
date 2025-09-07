"use client"

import * as React from 'react'
import { TrendingUp, TrendingDown } from "lucide-react"
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts"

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

interface DataQualityAreaChartProps {
  data: Array<{
    date: string
    completeness: number
    accuracy: number
    consistency: number
  }>
  title?: string
  description?: string
  className?: string
}

const chartConfig = {
  completeness: {
    label: "Completitud",
    color: "var(--chart-1)",
  },
  accuracy: {
    label: "Precisión", 
    color: "var(--chart-2)",
  },
  consistency: {
    label: "Consistencia",
    color: "var(--chart-3)",
  },
} satisfies ChartConfig

export function DataQualityAreaChart({ 
  data, 
  title = "Evolución Calidad de Datos",
  description = "Métricas de calidad durante los últimos 30 días",
  className 
}: DataQualityAreaChartProps) {
  // Calcular tendencia
  const latestScore = data[data.length - 1]?.completeness || 0
  const previousScore = data[data.length - 2]?.completeness || 0
  const trend = latestScore - previousScore
  const trendPercentage = previousScore > 0 ? ((trend / previousScore) * 100).toFixed(1) : '0'

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {title}
        </CardTitle>
        <CardDescription>
          {description}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="aspect-auto h-[300px] w-full">
          <AreaChart
            accessibilityLayer
            data={data}
            margin={{
              left: 12,
              right: 12,
            }}
          >
            <defs>
              <linearGradient id="fillCompleteness" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-completeness)"
                  stopOpacity={0.8}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-completeness)"
                  stopOpacity={0.1}
                />
              </linearGradient>
              <linearGradient id="fillAccuracy" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-accuracy)"
                  stopOpacity={0.8}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-accuracy)"
                  stopOpacity={0.1}
                />
              </linearGradient>
              <linearGradient id="fillConsistency" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-consistency)"
                  stopOpacity={0.8}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-consistency)"
                  stopOpacity={0.1}
                />
              </linearGradient>
            </defs>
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
            <Area
              dataKey="completeness"
              type="natural"
              fill="url(#fillCompleteness)"
              fillOpacity={0.4}
              stroke="var(--color-completeness)"
              stackId="a"
            />
            <Area
              dataKey="accuracy"
              type="natural"
              fill="url(#fillAccuracy)"
              fillOpacity={0.4}
              stroke="var(--color-accuracy)"
              stackId="a"
            />
            <Area
              dataKey="consistency"
              type="natural"
              fill="url(#fillConsistency)"
              fillOpacity={0.4}
              stroke="var(--color-consistency)"
              stackId="a"
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>
      <CardFooter>
        <div className="flex w-full items-start gap-2 text-sm">
          <div className="grid gap-2">
            <div className="flex items-center gap-2 leading-none font-medium">
              {trend >= 0 ? (
                <>
                  Mejora del {trendPercentage}% vs día anterior
                  <TrendingUp className="h-4 w-4 text-green-500" />
                </>
              ) : (
                <>
                  Bajó {Math.abs(parseFloat(trendPercentage))}% vs día anterior
                  <TrendingDown className="h-4 w-4 text-red-500" />
                </>
              )}
            </div>
            <div className="text-muted-foreground flex items-center gap-2 leading-none">
              Promedio general: {(latestScore).toFixed(1)}%
            </div>
          </div>
        </div>
      </CardFooter>
    </Card>
  )
}
