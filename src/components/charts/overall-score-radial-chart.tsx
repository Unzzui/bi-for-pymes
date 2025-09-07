"use client"

import * as React from 'react'
import { TrendingUp, Target } from "lucide-react"
import { Label, RadialBar, RadialBarChart, PolarGrid, PolarRadiusAxis } from "recharts"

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

interface OverallScoreRadialChartProps {
  data: {
    score: number
    target: number
    label: string
  }
  title?: string
  description?: string
  className?: string
}

const chartConfig = {
  score: {
    label: "Puntuación",
    color: "hsl(var(--chart-1))",
  },
} satisfies ChartConfig

export function OverallScoreRadialChart({ 
  data, 
  title = "Puntuación General",
  description = "Score global de calidad de datos",
  className 
}: OverallScoreRadialChartProps) {
  
  const chartData = [{ 
    name: data.label, 
    value: data.score, 
    fill: data.score >= data.target ? "hsl(var(--chart-1))" : "hsl(var(--chart-2))" 
  }]

  const getScoreStatus = (score: number, target: number) => {
    if (score >= target) return { status: 'Excelente', color: 'text-green-500' }
    if (score >= target - 10) return { status: 'Bueno', color: 'text-yellow-500' }
    if (score >= target - 20) return { status: 'Regular', color: 'text-orange-500' }
    return { status: 'Crítico', color: 'text-red-500' }
  }

  const { status, color } = getScoreStatus(data.score, data.target)
  const improvement = data.score - data.target

  return (
    <Card className={`flex flex-col ${className}`}>
      <CardHeader className="items-center pb-0">
        <CardTitle className="flex items-center gap-2">
          <Target className="h-5 w-5 text-blue-500" />
          {title}
        </CardTitle>
        <CardDescription>
          {description}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        <ChartContainer
          config={chartConfig}
          className="mx-auto aspect-square max-h-[250px]"
        >
          <RadialBarChart
            data={chartData}
            startAngle={0}
            endAngle={250}
            innerRadius={60}
            outerRadius={110}
          >
            <PolarGrid
              gridType="circle"
              radialLines={false}
              stroke="none"
              className="first:fill-muted last:fill-background"
              polarRadius={[66, 54]}
            />
            <RadialBar 
              dataKey="value" 
              background 
              cornerRadius={10}
              fill={chartData[0]?.fill || "hsl(var(--chart-1))"}
            />
            <PolarRadiusAxis tick={false} tickLine={false} axisLine={false}>
              <Label
                content={({ viewBox }) => {
                  if (viewBox && "cx" in viewBox && "cy" in viewBox) {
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
                          className="fill-foreground text-4xl font-bold"
                        >
                          {data.score}%
                        </tspan>
                        <tspan
                          x={viewBox.cx}
                          y={(viewBox.cy || 0) + 24}
                          className={`fill-muted-foreground text-sm font-medium ${color}`}
                        >
                          {status}
                        </tspan>
                      </text>
                    );
                  }
                }}
              />
            </PolarRadiusAxis>
          </RadialBarChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col gap-2 text-sm">
        <div className="flex items-center gap-2 leading-none font-medium">
          {improvement >= 0 ? (
            <>
              {improvement.toFixed(1)} puntos sobre la meta
              <TrendingUp className="h-4 w-4 text-green-500" />
            </>
          ) : (
            <>
              {Math.abs(improvement).toFixed(1)} puntos bajo la meta
              <TrendingUp className="h-4 w-4 text-orange-500" />
            </>
          )}
        </div>
        <div className="text-muted-foreground leading-none">
          Meta establecida: {data.target}% • Estado: {status}
        </div>
      </CardFooter>
    </Card>
  )
}
