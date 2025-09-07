import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { TrendDirection } from '@/types'
import { ArrowUp, ArrowDown, Minus } from 'lucide-react'

interface MetricCardProps {
  title: string
  value: string | number
  description?: string
  trend?: {
    direction: TrendDirection
    value: number
  }
  className?: string
  variant?: 'default' | 'success' | 'warning' | 'error'
}

const variantStyles = {
  default: '',
  success: 'border-quality-good/20 bg-quality-good/5',
  warning: 'border-quality-fair/20 bg-quality-fair/5',
  error: 'border-quality-critical/20 bg-quality-critical/5',
}

const trendIcons = {
  up: ArrowUp,
  down: ArrowDown,
  stable: Minus,
}

const trendColors = {
  up: 'text-quality-good',
  down: 'text-quality-critical',
  stable: 'text-muted-foreground',
}

export function MetricCard({
  title,
  value,
  description,
  trend,
  className,
  variant = 'default',
}: MetricCardProps) {
  const TrendIcon = trend ? trendIcons[trend.direction] : null

  return (
    <Card className={cn(variantStyles[variant], className)}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {trend && TrendIcon && (
          <div className={cn('flex items-center text-xs', trendColors[trend.direction])}>
            <TrendIcon className="h-3 w-3 mr-1" />
            {trend.value}%
          </div>
        )}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {description && (
          <CardDescription className="mt-1">{description}</CardDescription>
        )}
      </CardContent>
    </Card>
  )
}