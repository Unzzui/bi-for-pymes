'use client';

import { TrendingUp, TrendingDown, Minus, ArrowUp, ArrowDown } from 'lucide-react';
import { TrendDirection } from '@/types';
import { cn } from '@/lib/utils';

export interface TrendIndicatorProps {
  trend: TrendDirection;
  value?: string | number;
  label?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'icon' | 'badge' | 'inline';
  showLabel?: boolean;
}

export function TrendIndicator({
  trend,
  value,
  label,
  className,
  size = 'md',
  variant = 'icon',
  showLabel = true
}: TrendIndicatorProps) {
  const getTrendIcon = () => {
    const iconSizes = {
      sm: 'w-3 h-3',
      md: 'w-4 h-4',
      lg: 'w-5 h-5'
    };
    
    const iconClass = iconSizes[size];
    
    switch (trend) {
      case 'up':
        return variant === 'inline' 
          ? <ArrowUp className={iconClass} />
          : <TrendingUp className={iconClass} />;
      case 'down':
        return variant === 'inline' 
          ? <ArrowDown className={iconClass} />
          : <TrendingDown className={iconClass} />;
      case 'stable':
      default:
        return <Minus className={iconClass} />;
    }
  };

  const getTrendColor = () => {
    switch (trend) {
      case 'up':
        return 'text-[hsl(var(--quality-excellent))]';
      case 'down':
        return 'text-[hsl(var(--quality-critical))]';
      case 'stable':
      default:
        return 'text-muted-foreground';
    }
  };

  const getBadgeColor = () => {
    switch (trend) {
      case 'up':
        return 'bg-[hsl(var(--quality-excellent))]/10 text-[hsl(var(--quality-excellent))]';
      case 'down':
        return 'bg-[hsl(var(--quality-critical))]/10 text-[hsl(var(--quality-critical))]';
      case 'stable':
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const getTrendText = () => {
    switch (trend) {
      case 'up':
        return 'Trending up';
      case 'down':
        return 'Trending down';
      case 'stable':
      default:
        return 'Stable';
    }
  };

  const sizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base'
  };

  const badgeSizeClasses = {
    sm: 'px-1.5 py-0.5 text-xs',
    md: 'px-2 py-1 text-sm',
    lg: 'px-3 py-1.5 text-base'
  };

  // Icon variant
  if (variant === 'icon') {
    return (
      <div className={cn(
        "inline-flex items-center gap-1",
        getTrendColor(),
        className
      )}>
        {getTrendIcon()}
        {value && (
          <span className={cn("font-medium", sizeClasses[size])}>
            {value}
          </span>
        )}
        {showLabel && label && (
          <span className={cn("text-muted-foreground", sizeClasses[size])}>
            {label}
          </span>
        )}
      </div>
    );
  }

  // Badge variant
  if (variant === 'badge') {
    return (
      <span className={cn(
        "inline-flex items-center gap-1 rounded-full font-medium",
        getBadgeColor(),
        badgeSizeClasses[size],
        className
      )}>
        {getTrendIcon()}
        {value && <span>{value}</span>}
        {showLabel && (label || getTrendText())}
      </span>
    );
  }

  // Inline variant
  return (
    <div className={cn(
      "inline-flex items-center gap-2",
      className
    )}>
      <div className={cn(
        "inline-flex items-center gap-1",
        getTrendColor()
      )}>
        {getTrendIcon()}
        {value && (
          <span className={cn("font-semibold", sizeClasses[size])}>
            {value}
          </span>
        )}
      </div>
      {showLabel && (label || getTrendText()) && (
        <span className={cn(
          "text-muted-foreground",
          sizeClasses[size]
        )}>
          {label || getTrendText()}
        </span>
      )}
    </div>
  );
}

// Compound component for multiple trends
export interface TrendComparisonProps {
  trends: Array<{
    label: string;
    trend: TrendDirection;
    value?: string | number;
  }>;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function TrendComparison({ 
  trends, 
  className,
  size = 'md' 
}: TrendComparisonProps) {
  return (
    <div className={cn(
      "flex flex-wrap gap-4",
      className
    )}>
      {trends.map((item, index) => (
        <TrendIndicator
          key={index}
          trend={item.trend}
          value={item.value}
          label={item.label}
          size={size}
          variant="inline"
        />
      ))}
    </div>
  );
}

// Helper component for metric cards with trends
export interface MetricWithTrendProps {
  title: string;
  value: string | number;
  trend: TrendDirection;
  trendValue?: string | number;
  description?: string;
  className?: string;
}

export function MetricWithTrend({
  title,
  value,
  trend,
  trendValue,
  description,
  className
}: MetricWithTrendProps) {
  return (
    <div className={cn(
      "bg-card p-4 rounded-lg border border-border",
      className
    )}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">
            {title}
          </p>
          <p className="mt-1 text-2xl font-bold text-card-foreground">
            {value}
          </p>
          {description && (
            <p className="mt-1 text-sm text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        <TrendIndicator
          trend={trend}
          value={trendValue}
          variant="badge"
          size="sm"
          showLabel={false}
        />
      </div>
    </div>
  );
}