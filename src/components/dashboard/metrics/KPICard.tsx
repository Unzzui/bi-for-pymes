'use client';

import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { DashboardMetric } from '@/services/mock';
import { cn } from '@/lib/utils';

export interface KPICardProps {
  metric: DashboardMetric;
  loading?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'compact';
}

export function KPICard({ 
  metric, 
  loading = false, 
  className,
  size = 'md',
  variant = 'default'
}: KPICardProps) {
  const getChangeIcon = () => {
    if (metric.changeType === 'positive') {
      return <TrendingUp className="w-4 h-4" />;
    } else if (metric.changeType === 'negative') {
      return <TrendingDown className="w-4 h-4" />;
    } else {
      return <Minus className="w-4 h-4" />;
    }
  };

  const getChangeColor = () => {
    switch (metric.changeType) {
      case 'positive':
        return 'text-[hsl(var(--quality-excellent))] bg-[hsl(var(--quality-excellent))]/10';
      case 'negative':
        return 'text-[hsl(var(--quality-critical))] bg-[hsl(var(--quality-critical))]/10';
      default:
        return 'text-muted-foreground bg-muted';
    }
  };

  const sizeClasses = {
    sm: variant === 'compact' ? 'p-3' : 'p-4',
    md: variant === 'compact' ? 'p-4' : 'p-6',
    lg: variant === 'compact' ? 'p-5' : 'p-8'
  };

  const titleClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base'
  };

  const valueClasses = {
    sm: variant === 'compact' ? 'text-lg' : 'text-2xl',
    md: variant === 'compact' ? 'text-xl' : 'text-3xl',
    lg: variant === 'compact' ? 'text-2xl' : 'text-4xl'
  };

  const descriptionClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base'
  };

  if (loading) {
    return (
      <div className={cn(
        "bg-card rounded-lg border border-border animate-pulse",
        sizeClasses[size],
        className
      )}>
        <div className="flex items-center justify-between mb-3">
          <div className="h-4 bg-muted rounded w-2/3"></div>
          <div className="h-6 bg-muted rounded w-16"></div>
        </div>
        <div className="space-y-2">
          <div className="h-8 bg-muted rounded w-20"></div>
          <div className="h-3 bg-muted rounded w-full"></div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn(
      "bg-card rounded-lg border border-border hover:shadow-md transition-all duration-200 hover:border-border/80",
      sizeClasses[size],
      className
    )}>
      <div className="flex items-center justify-between">
        <h3 className={cn(
          "font-medium text-muted-foreground truncate",
          titleClasses[size]
        )}>
          {metric.title}
        </h3>
        <div className={cn(
          "inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium transition-colors",
          getChangeColor()
        )}>
          {getChangeIcon()}
          <span>{metric.change}</span>
        </div>
      </div>
      
      <div className={cn(
        "mt-2",
        variant === 'compact' ? 'mt-1' : 'mt-2'
      )}>
        <div className={cn(
          "font-bold text-card-foreground",
          valueClasses[size]
        )}>
          {metric.value}
        </div>
        {variant !== 'compact' && (
          <p className={cn(
            "mt-1 text-muted-foreground line-clamp-2",
            descriptionClasses[size]
          )}>
            {metric.description}
          </p>
        )}
      </div>
      
      {/* Optional trend indicator */}
      {metric.trend && variant !== 'compact' && (
        <div className="mt-3 pt-3 border-t border-border">
          <div className="flex items-center gap-2">
            <div className={cn(
              "w-2 h-2 rounded-full",
              metric.trend === 'up' && 'bg-[hsl(var(--quality-excellent))]',
              metric.trend === 'down' && 'bg-[hsl(var(--quality-critical))]',
              metric.trend === 'stable' && 'bg-muted-foreground'
            )} />
            <span className="text-xs text-muted-foreground capitalize">
              {metric.trend === 'up' ? 'Trending up' : 
               metric.trend === 'down' ? 'Trending down' : 'Stable'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}