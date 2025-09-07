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

interface CostosPorCategoriaPieChartProps {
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
  costos: {
    label: "Costos",
  },
  personal: {
    label: "Personal",
    color: "hsl(var(--chart-1))",
  },
  arriendo: {
    label: "Arriendo/Servicios",
    color: "hsl(var(--chart-2))",
  },
  materias_primas: {
    label: "Materias Primas",
    color: "hsl(var(--chart-3))",
  },
  marketing: {
    label: "Marketing",
    color: "hsl(var(--chart-4))",
  },
  otros: {
    label: "Otros",
    color: "hsl(var(--chart-5))",
  },
} satisfies ChartConfig

export function CostosPorCategoriaPieChart({ 
  data, 
  title = "Distribución de Costos",
  description = "Costos operacionales por categoría - Millones CLP",
  className 
}: CostosPorCategoriaPieChartProps) {
  const id = "pie-costos"
  
  const formatCategoria = (categoria: string | undefined) => {
    if (!categoria) return ''
    const categorias: { [key: string]: string } = {
      'personal': 'Personal',
      'arriendo': 'Arriendo/Servicios',
      'materias_primas': 'Materias Primas',
      'marketing': 'Marketing',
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

  const totalCostos = React.useMemo(
    () => data.reduce((acc, curr) => acc + curr.monto, 0),
    [data]
  )

  return (
    <Card data-chart={id} className="flex flex-col h-full rounded-none border-0">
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
            {categories
              .map((key) => data.find(d => d.categoria === key))
              .filter((item): item is NonNullable<typeof item> => item !== undefined)
              .map((item, index) => (
                <SelectItem
                  key={item.categoria}
                  value={item.categoria}
                  className="rounded-lg [&_span]:flex"
                >
                  <div className="flex items-center gap-2 text-xs">
                    <span
                      className="flex h-3 w-3 shrink-0 rounded-xs"
                      style={{
                        backgroundColor: `hsl(var(--chart-${(index % 5) + 1}))`,
                      }}
                    />
                    {formatCategoria(item.categoria)}
                  </div>
                </SelectItem>
              ))}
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
