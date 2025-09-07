"use client"

import * as React from "react"
import { CartesianGrid, Line, LineChart, XAxis } from "recharts"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"

interface FlujoCajaLineChartProps {
  data: Array<{
    fecha: string
    ingresos: number
    egresos: number
    saldo_acumulado: number
  }>
  title?: string
  description?: string
  className?: string
}

const chartConfig = {
  ingresos: {
    label: "Ingresos",
    color: "hsl(var(--chart-1))",
  },
  egresos: {
    label: "Egresos",
    color: "hsl(var(--chart-2))",
  },
  saldo_acumulado: {
    label: "Saldo Acumulado",
    color: "hsl(var(--chart-3))",
  },
} satisfies ChartConfig

export function FlujoCajaLineChart({ 
  data, 
  title = "Flujo de Caja",
  description = "Seguimiento de ingresos, egresos y saldo acumulado - Millones CLP",
  className 
}: FlujoCajaLineChartProps) {

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value * 1000000) // Convertir de millones a pesos
  }

  return (
    <Card className="pt-0">
      <CardHeader className="flex items-center gap-2 space-y-0 border-b py-5 sm:flex-row">
        <div className="grid flex-1 gap-1">
          <CardTitle>{title}</CardTitle>
          <CardDescription>
            {description}
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-[250px] w-full"
        >
          <LineChart data={data}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="fecha"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
              tickFormatter={(value) => {
                const date = new Date(value)
                return date.toLocaleDateString("es-ES", {
                  month: "short",
                  day: "numeric",
                })
              }}
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  labelFormatter={(value) => {
                    return new Date(value).toLocaleDateString("es-ES", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })
                  }}
                  formatter={(value, name) => [
                    formatCurrency(value as number),
                    name === 'ingresos' ? 'Ingresos' : 
                    name === 'egresos' ? 'Egresos' : 'Saldo Acumulado'
                  ]}
                  indicator="dot"
                />
              }
            />
            <Line
              dataKey="ingresos"
              type="monotone"
              stroke="var(--color-ingresos)"
              strokeWidth={2}
              dot={false}
            />
            <Line
              dataKey="egresos"
              type="monotone"
              stroke="var(--color-egresos)"
              strokeWidth={2}
              dot={false}
            />
            <Line
              dataKey="saldo_acumulado"
              type="monotone"
              stroke="var(--color-saldo_acumulado)"
              strokeWidth={2}
              dot={false}
            />
            <ChartLegend content={<ChartLegendContent />} />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
