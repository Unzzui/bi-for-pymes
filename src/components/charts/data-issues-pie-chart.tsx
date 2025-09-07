"use client"

import * as React from 'react'
import { TrendingUp, PieChart as PieChartIcon } from "lucide-react"
import { Pie, PieChart } from "recharts"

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

interface DataIssuesPieChartProps {
  data: Array<{
    issue_type: string
    count: number
    severity: 'low' | 'medium' | 'high' | 'critical'
  }>
  title?: string
  description?: string
  className?: string
}

const chartConfig = {
  count: {
    label: "Incidencias",
  },
  missing_data: {
    label: "Datos Faltantes",
    color: "var(--chart-1)",
  },
  duplicates: {
    label: "Duplicados",
    color: "var(--chart-2)",
  },
  format_errors: {
    label: "Errores de Formato",
    color: "var(--chart-3)",
  },
  outdated_records: {
    label: "Registros Obsoletos",
    color: "var(--chart-4)",
  },
  validation_failures: {
    label: "Fallos de Validación",
    color: "var(--chart-5)",
  },
} satisfies ChartConfig

export function DataIssuesPieChart({ 
  data, 
  title = "Distribución de Problemas",
  description = "Tipos de incidencias detectadas en los datos",
  className 
}: DataIssuesPieChartProps) {
  
  const chartData = data.map((item, index) => ({
    ...item,
    fill: `var(--chart-${(index % 5) + 1})`,
  }))

  const totalIssues = data.reduce((sum, item) => sum + item.count, 0)
  const criticalIssues = data.filter(item => item.severity === 'critical').length
  const highIssues = data.filter(item => item.severity === 'high').length

  const formatIssueType = (type: string) => {
    const types: { [key: string]: string } = {
      'missing_data': 'Datos Faltantes',
      'duplicates': 'Duplicados',
      'format_errors': 'Errores de Formato', 
      'outdated_records': 'Registros Obsoletos',
      'validation_failures': 'Fallos de Validación'
    }
    return types[type] || type
  }

  const getSeverityColor = (severity: string) => {
    const colors: { [key: string]: string } = {
      'low': 'text-green-500',
      'medium': 'text-yellow-500',
      'high': 'text-orange-500',
      'critical': 'text-red-500'
    }
    return colors[severity] || 'text-gray-500'
  }

  const getSeverityLabel = (severity: string) => {
    const labels: { [key: string]: string } = {
      'low': 'Baja',
      'medium': 'Media',
      'high': 'Alta',
      'critical': 'Crítica'
    }
    return labels[severity] || severity
  }

  return (
    <Card className={`flex flex-col ${className}`}>
      <CardHeader className="items-center pb-0">
        <CardTitle className="flex items-center gap-2">
          <PieChartIcon className="h-5 w-5 text-orange-500" />
          {title}
        </CardTitle>
        <CardDescription>
          {description}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        <ChartContainer
          config={chartConfig}
          className="mx-auto aspect-square max-h-[300px]"
        >
          <PieChart>
            <ChartTooltip
              cursor={false}
              content={({ active, payload }) => {
                if (active && payload && payload.length && payload[0]) {
                  const data = payload[0].payload
                  const percentage = ((data.count / totalIssues) * 100).toFixed(1)
                  return (
                    <div className="bg-card border border-border rounded-lg p-3 shadow-lg text-card-foreground">
                      <p className="font-medium text-foreground mb-1">
                        {formatIssueType(data.issue_type)}
                      </p>
                      <div className="space-y-1">
                        <p className="text-sm text-foreground">
                          <span className="font-medium">Cantidad:</span> {data.count.toLocaleString('es-CL')}
                        </p>
                        <p className="text-sm text-foreground">
                          <span className="font-medium">Porcentaje:</span> {percentage}%
                        </p>
                        <p className="text-sm text-foreground">
                          <span className="font-medium">Severidad:</span> 
                          <span className={`ml-1 font-medium ${getSeverityColor(data.severity)}`}>
                            {getSeverityLabel(data.severity)}
                          </span>
                        </p>
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Pie 
              data={chartData} 
              dataKey="count" 
              nameKey="issue_type"
              innerRadius={60}
              strokeWidth={2}
            />
          </PieChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col gap-2 text-sm">
        <div className="flex items-center gap-2 leading-none font-medium">
          {criticalIssues > 0 || highIssues > 0 ? (
            <>
              {criticalIssues + highIssues} problemas requieren atención inmediata
              <TrendingUp className="h-4 w-4 text-red-500" />
            </>
          ) : (
            <>
              Estado general saludable
              <TrendingUp className="h-4 w-4 text-green-500" />
            </>
          )}
        </div>
        <div className="text-muted-foreground leading-none">
          Total de incidencias: {totalIssues.toLocaleString('es-CL')} • {data.length} tipos detectados
        </div>
      </CardFooter>
    </Card>
  )
}
