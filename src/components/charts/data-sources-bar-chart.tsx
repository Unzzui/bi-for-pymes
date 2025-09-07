"use client"

import * as React from 'react'
import { TrendingUp, Database } from "lucide-react"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"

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

interface DataSourcesBarChartProps {
  data: Array<{
    source: string
    records: number
    quality_score: number
    status: 'connected' | 'error' | 'syncing'
  }>
  title?: string
  description?: string
  className?: string
}

const chartConfig = {
  records: {
    label: "Registros",
    color: "var(--chart-1)",
  },
  quality_score: {
    label: "Calidad (%)",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig

export function DataSourcesBarChart({ 
  data, 
  title = "Fuentes de Datos Activas",
  description = "Volumen de registros y calidad por fuente",
  className 
}: DataSourcesBarChartProps) {
  const totalRecords = data.reduce((sum, item) => sum + item.records, 0)
  const avgQuality = data.reduce((sum, item) => sum + item.quality_score, 0) / data.length

  const formatNumber = (value: number) => {
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`
    if (value >= 1000) return `${(value / 1000).toFixed(1)}K`
    return value.toString()
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="h-5 w-5 text-blue-500" />
          {title}
        </CardTitle>
        <CardDescription>
          {description}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="aspect-auto h-[300px] w-full">
          <BarChart accessibilityLayer data={data} margin={{ left: 20, right: 20 }}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="source"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              tickFormatter={(value) => {
                // Truncar nombres largos
                return value.length > 12 ? `${value.slice(0, 12)}...` : value
              }}
            />
            <YAxis
              yAxisId="left"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={formatNumber}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              tickFormatter={(value) => `${value}%`}
              domain={[0, 100]}
            />
            <ChartTooltip
              cursor={false}
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  const item = data.find(d => d.source === label)
                  return (
                    <div className="bg-card border border-border rounded-lg p-3 shadow-lg text-card-foreground">
                      <p className="font-medium text-foreground mb-2">{label}</p>
                      <div className="space-y-1">
                        <p className="text-sm text-foreground">
                          <span className="font-medium">Registros:</span> {formatNumber(item?.records || 0)}
                        </p>
                        <p className="text-sm text-foreground">
                          <span className="font-medium">Calidad:</span> {item?.quality_score}%
                        </p>
                        <p className="text-sm text-foreground">
                          <span className="font-medium">Estado:</span> 
                          <span className={`ml-1 capitalize ${
                            item?.status === 'connected' ? 'text-green-500' :
                            item?.status === 'error' ? 'text-red-500' : 'text-yellow-500'
                          }`}>
                            {item?.status === 'connected' ? 'Conectado' :
                             item?.status === 'error' ? 'Error' : 'Sincronizando'}
                          </span>
                        </p>
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar 
              yAxisId="left"
              dataKey="records" 
              fill="var(--color-records)" 
              radius={[4, 4, 0, 0]} 
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col items-start gap-2 text-sm">
        <div className="flex gap-2 leading-none font-medium">
          Total de {formatNumber(totalRecords)} registros procesados
          <TrendingUp className="h-4 w-4" />
        </div>
        <div className="text-muted-foreground leading-none">
          Calidad promedio: {avgQuality.toFixed(1)}% • {data.length} fuentes activas
        </div>
      </CardFooter>
    </Card>
  )
}
