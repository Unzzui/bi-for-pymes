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

interface FlujoMercanciaChartProps {
  data: Array<{
    mes: string
    ventas: number  // Recepción
    meta: number    // Despacho
    costos: number  // No usado
  }>
  title?: string
  description?: string
  className?: string
}

const chartConfig = {
  ventas: {
    label: "Recepción",
    color: "hsl(var(--chart-1))",
  },
  meta: {
    label: "Despacho",
    color: "hsl(var(--chart-2))",
  },
} satisfies ChartConfig

export function FlujoMercanciaChart({ 
  data, 
  title = "Flujo de Mercancía",
  description = "Recepción vs Despacho Diario",
  className 
}: FlujoMercanciaChartProps) {
  const [timeRange, setTimeRange] = React.useState("7d")

  const formatUnits = (value: number) => {
    return `${value} unidades`
  }

  const filteredData = React.useMemo(() => {
    let days = 7
    if (timeRange === "3d") days = 3
    if (timeRange === "14d") days = 14
    return data.slice(-days)
  }, [data, timeRange])

  return (
    <Card className={`h-full flex flex-col rounded-none border-0 ${className || ''}`}>
      <CardHeader className="flex items-center gap-2 space-y-0 border-b py-3 sm:flex-row flex-shrink-0">
        <div className="grid flex-1 gap-1">
          <CardTitle className="text-lg font-semibold">{title}</CardTitle>
          <CardDescription className="text-xs">
            {description}
          </CardDescription>
        </div>
        <Select value={timeRange} onValueChange={setTimeRange}>
          <SelectTrigger
            className="ml-auto h-7 w-[130px] rounded-lg pl-2.5"
            aria-label="Select a value"
          >
            <SelectValue placeholder="Últimos 7 días" />
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            <SelectItem value="3d" className="rounded-lg">
              Últimos 3 días
            </SelectItem>
            <SelectItem value="7d" className="rounded-lg">
              Últimos 7 días
            </SelectItem>
            <SelectItem value="14d" className="rounded-lg">
              Últimos 14 días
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
              <linearGradient id="fillRecepcion" x1="0" y1="0" x2="0" y2="1">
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
              <linearGradient id="fillDespacho" x1="0" y1="0" x2="0" y2="1">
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
            </defs>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="mes"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  formatter={(value, name) => [
                    formatUnits(value as number),
                    name === 'ventas' ? 'Recepción' : 'Despacho'
                  ]}
                  indicator="dot"
                />
              }
            />
            <Area
              dataKey="meta"
              type="natural"
              fill="url(#fillDespacho)"
              stroke="var(--color-meta)"
              stackId="a"
              style={{
                transition: 'fill 0.7s ease-in-out, stroke 0.7s ease-in-out'
              }}
            />
            <Area
              dataKey="ventas"
              type="natural"
              fill="url(#fillRecepcion)"
              stroke="var(--color-ventas)"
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