"use client"

import { TrendingUp } from "lucide-react"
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

interface IndicadoresEmpresarialesRadarChartProps {
  data: Array<{
    indicador: string
    actual: number
    meta: number
    industria: number
  }>
  className?: string
}

// Transformar datos al formato exacto del ejemplo
function transformToExampleFormat(data: any[]) {
  return data.map(item => ({
    month: item.indicador,
    desktop: item.actual
  }))
}

const chartConfig = {
  desktop: {
    label: "Desktop",
    color: "hsl(var(--chart-1))",
  },
} satisfies ChartConfig

export function IndicadoresEmpresarialesRadarChart({ 
  data,
  className 
}: IndicadoresEmpresarialesRadarChartProps) {

  const chartData = transformToExampleFormat(data)

  return (
    <Card className={className}>
      <CardHeader className="items-center">
        <CardTitle>Indicadores Empresariales</CardTitle>
        <CardDescription>
          Rendimiento actual de indicadores clave
        </CardDescription>
      </CardHeader>
      <CardContent className="pb-0">
        <ChartContainer
          config={chartConfig}
          className="mx-auto aspect-square max-h-[250px]"
        >
          <RadarChart data={chartData}>
            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
            <PolarAngleAxis dataKey="month" />
            <PolarGrid />
            <Radar
              dataKey="desktop"
              fill="var(--color-desktop)"
              fillOpacity={0.6}
              dot={{
                r: 4,
                fillOpacity: 1,
              }}
            />
          </RadarChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col gap-2 text-sm">
        <div className="flex items-center gap-2 leading-none font-medium">
          Rendimiento general mejorando 8.3% <TrendingUp className="h-4 w-4" />
        </div>
        <div className="text-muted-foreground flex items-center gap-2 leading-none">
          Análisis comparativo empresarial - Septiembre 2025
        </div>
      </CardFooter>
    </Card>
  )
}
