'use client';

import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface MetricGridProps {
  children: ReactNode;
  cols?: 1 | 2 | 3 | 4 | 5 | 6;
  gap?: 'sm' | 'md' | 'lg';
  className?: string;
  responsive?: boolean;
}

export function MetricGrid({ 
  children, 
  cols = 4, 
  gap = 'md',
  className,
  responsive = true
}: MetricGridProps) {
  const gapClasses = {
    sm: 'gap-3',
    md: 'gap-4',
    lg: 'gap-6'
  };

  const colClasses = responsive ? {
    1: 'grid-cols-1',
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
    5: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5',
    6: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6'
  } : {
    1: 'grid-cols-1',
    2: 'grid-cols-2',
    3: 'grid-cols-3',
    4: 'grid-cols-4',
    5: 'grid-cols-5',
    6: 'grid-cols-6'
  };

  return (
    <div className={cn(
      "grid",
      colClasses[cols],
      gapClasses[gap],
      className
    )}>
      {children}
    </div>
  );
}

// Specialized grid layouts for common use cases
export interface KPIGridProps {
  children: ReactNode;
  className?: string;
  variant?: 'default' | 'compact' | 'detailed';
}

export function KPIGrid({ 
  children, 
  className,
  variant = 'default'
}: KPIGridProps) {
  const variantConfig = {
    default: { cols: 4 as const, gap: 'md' as const },
    compact: { cols: 6 as const, gap: 'sm' as const },
    detailed: { cols: 3 as const, gap: 'lg' as const }
  };

  const config = variantConfig[variant];

  return (
    <MetricGrid
      cols={config.cols}
      gap={config.gap}
      className={className}
    >
      {children}
    </MetricGrid>
  );
}

export interface TwoColumnGridProps {
  leftContent: ReactNode;
  rightContent: ReactNode;
  leftSpan?: number;
  rightSpan?: number;
  gap?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function TwoColumnGrid({
  leftContent,
  rightContent,
  leftSpan = 2,
  rightSpan = 1,
  gap = 'md',
  className
}: TwoColumnGridProps) {
  const gapClasses = {
    sm: 'gap-3',
    md: 'gap-6',
    lg: 'gap-8'
  };

  const spanClasses = {
    left: `lg:col-span-${leftSpan}`,
    right: `lg:col-span-${rightSpan}`
  };

  return (
    <div className={cn(
      "grid grid-cols-1 lg:grid-cols-3",
      gapClasses[gap],
      className
    )}>
      <div className={cn("space-y-6", spanClasses.left)}>
        {leftContent}
      </div>
      <div className={cn("space-y-6", spanClasses.right)}>
        {rightContent}
      </div>
    </div>
  );
}

// Adaptive grid that adjusts based on number of items
export interface AdaptiveGridProps {
  children: ReactNode;
  minCols?: number;
  maxCols?: number;
  gap?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function AdaptiveGrid({ 
  children, 
  minCols = 1,
  maxCols = 4,
  gap = 'md',
  className
}: AdaptiveGridProps) {
  const childrenArray = Array.isArray(children) ? children : [children];
  const itemCount = childrenArray.length;
  
  // Determine optimal columns based on item count
  let cols: MetricGridProps['cols'] = Math.min(Math.max(itemCount, minCols), maxCols) as MetricGridProps['cols'];
  
  // Adjust for common layouts
  if (itemCount <= 2) cols = 2;
  else if (itemCount === 3) cols = 3;
  else if (itemCount <= 4) cols = 4;
  else if (itemCount <= 6) cols = 3; // Show 3 cols for 5-6 items
  else cols = 4; // Default to 4 for many items

  return (
    <MetricGrid
      cols={cols}
      gap={gap}
      className={className}
    >
      {children}
    </MetricGrid>
  );
}

// Grid with auto-fit columns
export interface AutoFitGridProps {
  children: ReactNode;
  minItemWidth?: string;
  gap?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function AutoFitGrid({ 
  children, 
  minItemWidth = '250px',
  gap = 'md',
  className
}: AutoFitGridProps) {
  const gapClasses = {
    sm: 'gap-3',
    md: 'gap-4',
    lg: 'gap-6'
  };

  return (
    <div 
      className={cn(
        "grid",
        gapClasses[gap],
        className
      )}
      style={{
        gridTemplateColumns: `repeat(auto-fit, minmax(${minItemWidth}, 1fr))`
      }}
    >
      {children}
    </div>
  );
}

// Staggered grid for interesting layouts
export interface StaggeredGridProps {
  children: ReactNode;
  className?: string;
}

export function StaggeredGrid({ 
  children, 
  className 
}: StaggeredGridProps) {
  const childrenArray = Array.isArray(children) ? children : [children];
  
  return (
    <div className={cn(
      "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4",
      className
    )}>
      {childrenArray.map((child, index) => (
        <div
          key={index}
          className={cn(
            index % 4 === 1 && "sm:mt-8",
            index % 6 === 2 && "lg:mt-16"
          )}
        >
          {child}
        </div>
      ))}
    </div>
  );
}