"use client"

import * as React from "react"
import { Label, Pie, PieChart, Sector } from "recharts"
import { PieSectorDataItem } from "recharts/types/polar/Pie"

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
  ChartStyle,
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

interface VentasPorCategoriaPieChartProps {
  data: Array<{
    categoria: string
    monto: number
    porcentaje: number
  }>
  title?: string
  description?: string
  className?: string
}

const chartConfig = {
  ventas: {
    label: "Ventas",
  },
  productos: {
    label: "Productos",
    color: "hsl(var(--chart-1))",
  },
  servicios: {
    label: "Servicios",
    color: "hsl(var(--chart-2))",
  },
  consultoria: {
    label: "Consultoría",
    color: "hsl(var(--chart-3))",
  },
  suscripciones: {
    label: "Suscripciones",
    color: "hsl(var(--chart-4))",
  },
  otros: {
    label: "Otros",
    color: "hsl(var(--chart-5))",
  },
} satisfies ChartConfig

export function VentasPorCategoriaPieChart({ 
  data, 
  title = "Distribución de Ventas",
  description = "Ventas por categoría - Millones CLP",
  className 
}: VentasPorCategoriaPieChartProps) {
  const id = "pie-ventas"
  
  const formatCategoria = (categoria: string | undefined) => {
    if (!categoria) return ''
    const categorias: { [key: string]: string } = {
      'productos': 'Productos',
      'servicios': 'Servicios',
      'consultoria': 'Consultoría',
      'suscripciones': 'Suscripciones',
      'otros': 'Otros'
    }
    return categorias[categoria.toLowerCase().replace(/\s+/g, '_')] || categoria
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value * 1000000) // Convertir de millones a pesos
  }

  const [activeCategory, setActiveCategory] = React.useState(data[0]?.categoria || "")

  const activeIndex = React.useMemo(
    () => data.findIndex((item) => item.categoria === activeCategory),
    [activeCategory, data]
  )

  const categories = React.useMemo(() => data.map((item) => item.categoria), [data])

  const chartData = data.map((item, index) => ({
    ...item,
    fill: `hsl(var(--chart-${(index % 5) + 1}))`,
  }))

  const totalVentas = React.useMemo(
    () => data.reduce((acc, curr) => acc + curr.monto, 0),
    [data]
  )

  return (
    <Card data-chart={id} className="h-full flex flex-col rounded-none border-0">
      <ChartStyle id={id} config={chartConfig} />
      <CardHeader className="flex items-center gap-2 space-y-0 border-b py-3 flex-shrink-0">
        <div className="grid gap-1 flex-1">
          <CardTitle className="text-lg font-semibold">{title}</CardTitle>
          <CardDescription className="text-xs">{description}</CardDescription>
        </div>
        <Select value={activeCategory} onValueChange={setActiveCategory}>
          <SelectTrigger
            className="ml-auto h-7 w-[130px] rounded-lg pl-2.5"
            aria-label="Select a value"
          >
            <SelectValue placeholder="Seleccionar categoría" />
          </SelectTrigger>
          <SelectContent align="end" className="rounded-xl">
            {categories.map((key) => {
              const item = data.find(d => d.categoria === key)
              if (!item) return null

              return (
                <SelectItem
                  key={key}
                  value={key}
                  className="rounded-lg [&_span]:flex"
                >
                  <div className="flex items-center gap-2 text-xs">
                    <span
                      className="flex h-3 w-3 shrink-0 rounded-xs"
                      style={{
                        backgroundColor: `hsl(var(--chart-${(categories.indexOf(key) % 5) + 1}))`,
                      }}
                    />
                    {formatCategoria(key)}
                  </div>
                </SelectItem>
              )
            })}
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent className="flex flex-1 items-center justify-center p-4">
        <ChartContainer
          id={id}
          config={chartConfig}
          className="w-full h-full min-h-0"
        >
          <PieChart>
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel />}
            />
            <Pie
              data={chartData}
              dataKey="monto"
              nameKey="categoria"
              innerRadius={60}
              strokeWidth={5}
              activeIndex={activeIndex}
              activeShape={({
                outerRadius = 0,
                ...props
              }: PieSectorDataItem) => (
                <g>
                  <Sector {...props} outerRadius={outerRadius + 10} style={{
                    transition: 'fill 0.7s ease-in-out, stroke 0.7s ease-in-out'
                  }} />
                  <Sector
                    {...props}
                    outerRadius={outerRadius + 25}
                    innerRadius={outerRadius + 12}
                    style={{
                      transition: 'fill 0.7s ease-in-out, stroke 0.7s ease-in-out'
                    }}
                  />
                </g>
              )}
              style={{
                transition: 'fill 0.7s ease-in-out'
              }}
            >
              <Label
                content={({ viewBox }) => {
                  if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                    const activeItem = data[activeIndex]
                    return (
                      <text
                        x={viewBox.cx}
                        y={viewBox.cy}
                        textAnchor="middle"
                        dominantBaseline="middle"
                      >
                        <tspan
                          x={viewBox.cx}
                          y={viewBox.cy}
                          className="fill-foreground text-3xl font-bold"
                        >
                          {activeItem?.porcentaje}%
                        </tspan>
                        <tspan
                          x={viewBox.cx}
                          y={(viewBox.cy || 0) + 24}
                          className="fill-muted-foreground"
                        >
                          {formatCategoria(activeItem?.categoria)}
                        </tspan>
                      </text>
                    )
                  }
                }}
              />
            </Pie>
          </PieChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}