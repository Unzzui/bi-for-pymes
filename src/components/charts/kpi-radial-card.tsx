"use client"

import React from 'react'
import {
  Label,
  PolarGrid,
  PolarRadiusAxis,
  RadialBar,
  RadialBarChart,
} from "recharts"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartConfig, ChartContainer } from "@/components/ui/chart"
import { TrendingUp, TrendingDown } from 'lucide-react'

interface KPIRadialCardProps {
  title: string
  value: string | number
  percentage: number
  change?: string | number
  trend?: 'up' | 'down'
  description?: string
  color?: string
  className?: string
}

export function KPIRadialCard({ 
  title, 
  value, 
  percentage, 
  change,
  trend,
  color = "hsl(var(--chart-1))",
  description,
  className
}: KPIRadialCardProps) {
  
  // Simplificar siguiendo el patrón de shadcn
  // Convertir var(--chart-X) a hsl(var(--chart-X)) si es necesario
  const normalizedColor = color.startsWith('var(--chart-') 
    ? `hsl(${color})` 
    : color;

  const chartData = [
    { 
      name: title,
      value: percentage, 
      fill: normalizedColor
    },
  ]

  const chartConfig = {
    value: {
      label: "Porcentaje",
    },
    [title.toLowerCase().replace(/\s+/g, '-')]: {
      label: title,
      color: normalizedColor,
    },
  } satisfies ChartConfig

  return (
    <Card className={`flex flex-col transition-all duration-300 ease-in-out ${className}`}>
      <CardHeader className="items-center pb-0">
        <CardTitle className="text-sm font-medium text-center">{title}</CardTitle>
        {description && (
          <p className="text-xs text-muted-foreground text-center">{description}</p>
        )}
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        <ChartContainer
          config={chartConfig}
          className="mx-auto aspect-square max-h-[180px]"
        >
          <RadialBarChart
            data={chartData}
            startAngle={0}
            endAngle={250}
            innerRadius={60}
            outerRadius={90}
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
                          className="fill-foreground text-2xl font-bold"
                        >
                          {value}
                        </tspan>
                        <tspan
                          x={viewBox.cx}
                          y={(viewBox.cy || 0) + 18}
                          className="fill-muted-foreground text-xs"
                        >
                          {percentage.toFixed(1)}%
                        </tspan>
                      </text>
                    )
                  }
                }}
              />
            </PolarRadiusAxis>
          </RadialBarChart>
        </ChartContainer>
      </CardContent>
      {change !== undefined && (
        <CardFooter className="flex-col gap-1 text-sm pt-0">
          <div className="flex items-center gap-2 font-medium leading-none">
            {trend === 'up' ? (
              <>
                <TrendingUp className="h-4 w-4 text-green-600" />
                <span className="text-green-600">
                  {change} vs mes anterior
                </span>
              </>
            ) : (
              <>
                <TrendingDown className="h-4 w-4 text-red-600" />
                <span className="text-red-600">
                  {change} vs mes anterior
                </span>
              </>
            )}
          </div>
        </CardFooter>
      )}
    </Card>
  )
}