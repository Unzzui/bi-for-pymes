"use client"

import React from 'react'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { cn } from '@/lib/utils'

interface PremiumKPICardProps {
  title: string
  value: string | number
  percentage: number
  change?: string | number
  trend?: 'up' | 'down'
  description?: string
  color?: string
  className?: string
}

export function PremiumKPICard({ 
  title, 
  value, 
  percentage, 
  change,
  trend,
  color = "hsl(var(--chart-2))", // Usa diferentes colores automáticos del tema
  description,
  className
}: PremiumKPICardProps) {

  // Cálculo para el círculo de progreso minimalista más compacto
  const radius = 35
  const circumference = 2 * Math.PI * radius
  const strokeDasharray = `${(percentage / 100) * circumference} ${circumference}`
  
  // Formatear valores monetarios grandes
  const formatValue = (val: string | number) => {
    const numVal = typeof val === 'string' ? parseFloat(val.replace(/[^\d.-]/g, '')) : val
    if (numVal >= 1000000) {
      return `${(numVal / 1000000).toFixed(1)}M`
    } else if (numVal >= 1000) {
      return `${(numVal / 1000).toFixed(0)}K`
    }
    return val
  }

  return (
    <Card className={cn("transition-all duration-300 ease-in-out hover:shadow-md h-fit", className)}>
      <div className="p-3 space-y-2">
        {/* Header compacto */}
        <div className="text-center">
          <h3 className="text-xs font-medium leading-tight">{title}</h3>
          {description && (
            <p className="text-[9px] text-muted-foreground leading-tight">{description}</p>
          )}
        </div>
        
        {/* Gauge compacto */}
        <div className="flex items-center justify-center">
          <div className="relative">
            <svg width="80" height="80" className="transform -rotate-90">
              {/* Background circle */}
              <circle
                cx="40"
                cy="40"
                r={radius}
                stroke="hsl(var(--muted-foreground))"
                strokeWidth="5"
                fill="none"
                className="opacity-10"
              />
              
              {/* Progress circle */}
              <circle
                cx="40"
                cy="40"
                r={radius}
                stroke={color}
                strokeWidth="5"
                fill="none"
                strokeDasharray={strokeDasharray}
                strokeLinecap="round"
                className="transition-all duration-700 ease-in-out"
              />
            </svg>
            
            {/* Center content */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-sm font-bold text-foreground leading-none">
                {formatValue(value)}
              </div>
              <div className="text-[9px] text-muted-foreground mt-0.5">
                {percentage.toFixed(1)}%
              </div>
            </div>
          </div>
        </div>
        
        {/* Trend indicator compacto */}
        {change !== undefined && (
          <div className="flex items-center justify-center gap-1">
            {trend === 'up' ? (
              <>
                <TrendingUp className="h-2.5 w-2.5 text-green-600" />
                <span className="text-green-600 text-[9px] font-medium">{change}</span>
              </>
            ) : (
              <>
                <TrendingDown className="h-2.5 w-2.5 text-red-600" />
                <span className="text-red-600 text-[9px] font-medium">{change}</span>
              </>
            )}
          </div>
        )}
      </div>
    </Card>
  )
}