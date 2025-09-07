"use client"

import React from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { cn } from '@/lib/utils'

interface BigNumberCardProps {
  title: string
  value: string | number
  change?: string | number
  trend?: 'up' | 'down'
  subtitle?: string
  className?: string
}

export function BigNumberCard({ 
  title, 
  value, 
  change,
  trend,
  subtitle,
  className
}: BigNumberCardProps) {
  
  // Formatear valores grandes
  const formatBigValue = (val: string | number) => {
    const numVal = typeof val === 'string' ? parseFloat(val.replace(/[^\d.-]/g, '')) : val
    if (numVal >= 1000000) {
      return `$${(numVal / 1000000).toFixed(1)}M`
    } else if (numVal >= 1000) {
      return `$${(numVal / 1000).toFixed(0)}K`
    }
    return typeof val === 'number' ? `$${val.toLocaleString()}` : val
  }

  return (
    <Card className={cn("h-full flex flex-col", className)}>
      <CardContent className="flex flex-col justify-center flex-1 p-2">
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground font-medium">{title}</p>
          <div>
            <p className="text-xl font-bold tracking-tight">
              {formatBigValue(value)}
            </p>
            {change !== undefined && (
              <div className="flex items-center gap-1 mt-1">
                {trend === 'up' ? (
                  <TrendingUp className="h-3 w-3 text-green-600" />
                ) : (
                  <TrendingDown className="h-3 w-3 text-red-600" />
                )}
                <span 
                  className={cn(
                    "text-xs font-medium",
                    trend === 'up' ? "text-green-600" : "text-red-600"
                  )}
                >
                  {change}
                </span>
              </div>
            )}
            {subtitle && (
              <p className="text-sm text-muted-foreground pt-2 border-t">
                {subtitle}
              </p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}