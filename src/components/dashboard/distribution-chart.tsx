"use client"

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { Pie, PieChart, Cell, ResponsiveContainer } from 'recharts'

interface DistributionData {
  name: string
  value: number
  percentage: number
  color: string
}

interface DistributionChartProps {
  title: string
  data: DistributionData[]
  className?: string
}

export function DistributionChart({ 
  title, 
  data, 
  className 
}: DistributionChartProps) {
  
  const chartConfig = {
    value: {
      label: "Cantidad",
    },
    ...data.reduce((config, item, index) => {
      config[item.name.toLowerCase().replace(/\s+/g, '-')] = {
        label: item.name,
        color: `hsl(var(--chart-${(index % 5) + 1}))`,
      }
      return config
    }, {} as Record<string, any>)
  } satisfies ChartConfig

  // Usar colores del tema automáticamente
  const dataWithThemeColors = data.map((item, index) => ({
    ...item,
    fill: `hsl(var(--chart-${(index % 5) + 1}))`
  }))

  return (
    <Card className={`h-full flex flex-col ${className}`}>
      <CardHeader className="flex items-center gap-2 space-y-0 border-b py-3 flex-shrink-0">
        <CardTitle className="text-lg font-semibold">{title}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col flex-1 p-4">
        <ChartContainer config={chartConfig} className="flex-1 w-full min-h-0">
          <PieChart>
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent hideLabel />}
            />
            <Pie
              data={dataWithThemeColors}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={80}
              innerRadius={40}
            >
              {dataWithThemeColors.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Pie>
          </PieChart>
        </ChartContainer>
        
        {/* Leyenda personalizada */}
        <div className="mt-4 grid grid-cols-1 gap-2">
          {data.map((item, index) => (
            <div key={item.name} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div 
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: `hsl(var(--chart-${(index % 5) + 1}))` }}
                />
                <span className="text-sm font-medium">{item.name}</span>
              </div>
              <div className="text-right">
                <div className="text-sm font-bold">{item.value.toLocaleString()}</div>
                <div className="text-xs text-muted-foreground">{item.percentage}%</div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}