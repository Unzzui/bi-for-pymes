"use client"

import * as React from "react"
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts"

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface VentasMensualesAreaChartProps {
  data: Array<{
    mes: string
    ventas: number
    meta: number
    costos: number
  }>
  title?: string
  description?: string
  className?: string
}

const chartConfig = {
  ventas: {
    label: "Ventas",
    color: "hsl(var(--chart-1))",
  },
  meta: {
    label: "Meta",
    color: "hsl(var(--chart-2))",
  },
  costos: {
    label: "Costos",
    color: "hsl(var(--chart-3))",
  },
} satisfies ChartConfig

export function VentasMensualesAreaChart({ 
  data, 
  title = "Evolución de Ventas Mensuales",
  description = "Ventas vs Meta - Millones CLP",
  className 
}: VentasMensualesAreaChartProps) {
  const [timeRange, setTimeRange] = React.useState("6m")

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value * 1000000) // Convertir de millones a pesos
  }

  const filteredData = React.useMemo(() => {
    let months = 6
    if (timeRange === "3m") months = 3
    if (timeRange === "12m") months = 12
    return data.slice(-months)
  }, [data, timeRange])

  return (
    <Card className="h-full flex flex-col rounded-none border-0">
      <CardHeader className="flex items-center gap-2 space-y-0 border-b py-3 sm:flex-row flex-shrink-0">
        <div className="grid flex-1 gap-1">
          <CardTitle className="text-lg font-semibold">{title}</CardTitle>
          <CardDescription className="text-xs">
            {description}
          </CardDescription>
        </div>
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger
            className="hidden w-[160px] rounded-lg sm:ml-auto sm:flex"
            aria-label="Select a value"
          >
            <SelectValue placeholder="Últimos 6 meses" />
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            <SelectItem value="3m" className="rounded-lg">
              Últimos 3 meses
            </SelectItem>
            <SelectItem value="6m" className="rounded-lg">
              Últimos 6 meses
            </SelectItem>
            <SelectItem value="12m" className="rounded-lg">
              Últimos 12 meses
            </SelectItem>
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent className="flex-1 p-4 min-h-0">
        <ChartContainer
          config={chartConfig}
          className="w-full h-full min-h-0"
        >
          <AreaChart data={filteredData}>
            <defs>
              <linearGradient id="fillVentas" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-ventas)"
                  stopOpacity={0.8}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-ventas)"
                  stopOpacity={0.1}
                />
              </linearGradient>
              <linearGradient id="fillMeta" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-meta)"
                  stopOpacity={0.8}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-meta)"
                  stopOpacity={0.1}
                />
              </linearGradient>
              <linearGradient id="fillCostos" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="5%"
                  stopColor="var(--color-costos)"
                  stopOpacity={0.8}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-costos)"
                  stopOpacity={0.1}
                />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="mes"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
              tickFormatter={(value) => value.slice(0, 3)}
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  formatter={(value, name) => [
                    formatCurrency(value as number),
                    name === 'ventas' ? 'Ventas' : name === 'meta' ? 'Meta' : 'Costos'
                  ]}
                  indicator="dot"
                />
              }
            />
            <Area
              dataKey="meta"
              type="natural"
              fill="url(#fillMeta)"
              stroke="var(--color-meta)"
              stackId="a"
              style={{
                transition: 'fill 0.7s ease-in-out, stroke 0.7s ease-in-out'
              }}
            />
            <Area
              dataKey="ventas"
              type="natural"
              fill="url(#fillVentas)"
              stroke="var(--color-ventas)"
              stackId="a"
              style={{
                transition: 'fill 0.7s ease-in-out, stroke 0.7s ease-in-out'
              }}
            />
            <Area
              dataKey="costos"
              type="natural"
              fill="url(#fillCostos)"
              stroke="var(--color-costos)"
              stackId="b"
              style={{
                transition: 'fill 0.7s ease-in-out, stroke 0.7s ease-in-out'
              }}
            />
            <ChartLegend content={<ChartLegendContent />} />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
