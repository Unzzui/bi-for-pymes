"use client"

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { cn } from '@/lib/utils'

interface SimpleGaugeProps {
  title: string
  value: string | number
  percentage: number
  change?: string | number
  trend?: 'up' | 'down'
  description?: string
  className?: string
}

export function SimpleGauge({ 
  title, 
  value, 
  percentage, 
  change,
  trend,
  description,
  className
}: SimpleGaugeProps) {

  const radius = 50
  const circumference = 2 * Math.PI * radius
  const strokeDasharray = `${(percentage / 100) * circumference} ${circumference}`

  return (
    <Card className={cn("h-full flex flex-col", className)}>
      <CardContent className="flex flex-col items-center justify-center space-y-3 flex-1 p-4">
        <h3 className="text-xs text-muted-foreground font-medium text-center">{title}</h3>
        {/* Gauge */}
        <div className="relative">
          <svg width="120" height="120" className="transform -rotate-90">
            {/* Background circle */}
            <circle
              cx="60"
              cy="60"
              r={radius}
              stroke="hsl(var(--muted-foreground))"
              strokeWidth="6"
              fill="none"
              className="opacity-10"
            />
            
            {/* Progress circle */}
            <circle
              cx="60"
              cy="60"
              r={radius}
              stroke="hsl(var(--chart-1))"
              strokeWidth="6"
              fill="none"
              strokeDasharray={strokeDasharray}
              strokeLinecap="round"
              className="transition-all duration-700 ease-in-out"
              style={{
                transition: 'stroke 0.7s ease-in-out, stroke-dasharray 0.7s ease-in-out'
              }}
            />
          </svg>
          
          {/* Center content */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-2xl font-bold text-foreground">
              {value}
            </div>
            <div className="text-sm text-muted-foreground">
              {percentage.toFixed(1)}%
            </div>
          </div>
        </div>
        
        {/* Description */}
        {description && (
          <p className="text-sm text-muted-foreground text-center">{description}</p>
        )}
        
        {/* Trend */}
        {change !== undefined && (
          <div className="flex items-center gap-2">
            {trend === 'up' ? (
              <TrendingUp className="h-4 w-4 text-green-600" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-600" />
            )}
            <span 
              className={cn(
                "text-sm font-medium",
                trend === 'up' ? "text-green-600" : "text-red-600"
              )}
            >
              {change} vs mes anterior
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}