'use client';

import { 
  AreaChart as RechartsAreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';
import { useTheme } from '@/hooks/use-theme';
import { ChartDataPoint } from '@/services/mock';
import { cn } from '@/lib/utils';

export interface AreaChartProps {
  data: ChartDataPoint[];
  loading?: boolean;
  className?: string;
  height?: number;
  showGrid?: boolean;
  showLegend?: boolean;
  showTooltip?: boolean;
  colors?: string[];
  xAxisKey?: string;
  yAxisKey?: string;
  title?: string;
  description?: string;
  fillOpacity?: number;
  strokeWidth?: number;
  type?: 'monotone' | 'linear' | 'step' | 'stepBefore' | 'stepAfter';
  stackId?: string;
}

export function AreaChart({
  data,
  loading = false,
  className,
  height = 300,
  showGrid = true,
  showLegend = false,
  showTooltip = true,
  colors = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))'],
  xAxisKey = 'date',
  yAxisKey = 'value',
  title,
  description,
  fillOpacity = 0.3,
  strokeWidth = 2,
  type = 'monotone',
  stackId
}: AreaChartProps) {
  const { theme } = useTheme();
  
  const isDark = theme === 'dark';
  
  const chartColors = {
    grid: 'hsl(var(--border))',
    text: 'hsl(var(--muted-foreground))',
    tooltip: {
      background: 'hsl(var(--popover))',
      border: 'hsl(var(--border))',
      text: 'hsl(var(--popover-foreground))'
    }
  };

  // Format data for display
  const formatXAxisValue = (value: string) => {
    if (!value) return '';
    
    // Try to parse as date
    const date = new Date(value);
    if (!isNaN(date.getTime())) {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
    
    return value;
  };

  const formatYAxisValue = (value: number) => {
    if (value >= 1000000) {
      return `${(value / 1000000).toFixed(1)}M`;
    } else if (value >= 1000) {
      return `${(value / 1000).toFixed(1)}K`;
    }
    return value.toString();
  };

  const formatTooltipValue = (value: number, name: string) => {
    return [formatYAxisValue(value), name];
  };

  const formatTooltipLabel = (label: string) => {
    const date = new Date(label);
    if (!isNaN(date.getTime())) {
      return date.toLocaleDateString('en-US', { 
        weekday: 'short',
        year: 'numeric',
        month: 'short', 
        day: 'numeric' 
      });
    }
    return label;
  };

  if (loading) {
    return (
      <div className={cn(
        "bg-card rounded-lg border border-border p-6",
        className
      )}>
        {title && (
          <div className="mb-4">
            <div className="h-6 bg-muted rounded w-1/3 animate-pulse"></div>
            {description && (
              <div className="h-4 bg-muted rounded w-1/2 mt-2 animate-pulse"></div>
            )}
          </div>
        )}
        <div 
          className="bg-muted rounded animate-pulse"
          style={{ height }}
        />
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className={cn(
        "bg-card rounded-lg border border-border p-6",
        className
      )}>
        {title && (
          <div className="mb-4">
            <h3 className="text-lg font-semibold text-card-foreground">
              {title}
            </h3>
            {description && (
              <p className="text-sm text-muted-foreground mt-1">
                {description}
              </p>
            )}
          </div>
        )}
        <div 
          className="flex items-center justify-center bg-gray-50 dark:bg-gray-700 rounded"
          style={{ height }}
        >
          <p className="text-muted-foreground">No data available</p>
        </div>
      </div>
    );
  }

  return (
    <div className={cn(
      "bg-card rounded-lg border border-border p-6",
      className
    )}>
      {title && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-card-foreground">
            {title}
          </h3>
          {description && (
            <p className="text-sm text-muted-foreground mt-1">
              {description}
            </p>
          )}
        </div>
      )}
      
      <ResponsiveContainer width="100%" height={height}>
        <RechartsAreaChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          {showGrid && (
            <CartesianGrid 
              strokeDasharray="3 3" 
              stroke={chartColors.grid}
              strokeOpacity={0.5}
            />
          )}
          <XAxis 
            dataKey={xAxisKey}
            tickFormatter={formatXAxisValue}
            tick={{ fill: chartColors.text, fontSize: 12 }}
            axisLine={{ stroke: chartColors.grid }}
            tickLine={{ stroke: chartColors.grid }}
          />
          <YAxis 
            tickFormatter={formatYAxisValue}
            tick={{ fill: chartColors.text, fontSize: 12 }}
            axisLine={{ stroke: chartColors.grid }}
            tickLine={{ stroke: chartColors.grid }}
          />
          {showTooltip && (
            <Tooltip 
              formatter={formatTooltipValue}
              labelFormatter={formatTooltipLabel}
              contentStyle={{
                backgroundColor: chartColors.tooltip.background,
                border: `1px solid ${chartColors.tooltip.border}`,
                borderRadius: '8px',
                color: chartColors.tooltip.text,
                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
              }}
            />
          )}
          {showLegend && (
            <Legend 
              wrapperStyle={{ color: chartColors.text }}
            />
          )}
          <Area 
            type={type} 
            dataKey={yAxisKey} 
            stackId={stackId}
            stroke={colors[0]} 
            fill={colors[0]}
            fillOpacity={fillOpacity}
            strokeWidth={strokeWidth}
            dot={{ fill: colors[0], strokeWidth: 2, r: 4 }}
            activeDot={{ r: 6, stroke: colors[0], strokeWidth: 2 }}
          />
        </RechartsAreaChart>
      </ResponsiveContainer>
    </div>
  );
}

// Multi-area chart variant
export interface MultiAreaChartProps extends Omit<AreaChartProps, 'data' | 'yAxisKey' | 'stackId'> {
  data: Array<Record<string, any>>;
  areas: Array<{
    dataKey: string;
    name: string;
    color: string;
    stackId?: string;
  }>;
}

export function MultiAreaChart({
  data,
  areas,
  loading = false,
  className,
  height = 300,
  showGrid = true,
  showLegend = true,
  showTooltip = true,
  xAxisKey = 'date',
  title,
  description,
  fillOpacity = 0.3,
  strokeWidth = 2,
  type = 'monotone'
}: MultiAreaChartProps) {
  const { theme } = useTheme();
  
  const isDark = theme === 'dark';
  
  const chartColors = {
    grid: 'hsl(var(--border))',
    text: 'hsl(var(--muted-foreground))',
    tooltip: {
      background: 'hsl(var(--popover))',
      border: 'hsl(var(--border))',
      text: 'hsl(var(--popover-foreground))'
    }
  };

  const formatXAxisValue = (value: string) => {
    const date = new Date(value);
    if (!isNaN(date.getTime())) {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
    return value;
  };

  const formatYAxisValue = (value: number) => {
    if (value >= 1000000) {
      return `${(value / 1000000).toFixed(1)}M`;
    } else if (value >= 1000) {
      return `${(value / 1000).toFixed(1)}K`;
    }
    return value.toString();
  };

  if (loading) {
    return (
      <div className={cn(
        "bg-card rounded-lg border border-border p-6",
        className
      )}>
        {title && (
          <div className="mb-4">
            <div className="h-6 bg-muted rounded w-1/3 animate-pulse"></div>
            {description && (
              <div className="h-4 bg-muted rounded w-1/2 mt-2 animate-pulse"></div>
            )}
          </div>
        )}
        <div 
          className="bg-muted rounded animate-pulse"
          style={{ height }}
        />
      </div>
    );
  }

  return (
    <div className={cn(
      "bg-card rounded-lg border border-border p-6",
      className
    )}>
      {title && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-card-foreground">
            {title}
          </h3>
          {description && (
            <p className="text-sm text-muted-foreground mt-1">
              {description}
            </p>
          )}
        </div>
      )}
      
      <ResponsiveContainer width="100%" height={height}>
        <RechartsAreaChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          {showGrid && (
            <CartesianGrid 
              strokeDasharray="3 3" 
              stroke={chartColors.grid}
              strokeOpacity={0.5}
            />
          )}
          <XAxis 
            dataKey={xAxisKey}
            tickFormatter={formatXAxisValue}
            tick={{ fill: chartColors.text, fontSize: 12 }}
            axisLine={{ stroke: chartColors.grid }}
            tickLine={{ stroke: chartColors.grid }}
          />
          <YAxis 
            tickFormatter={formatYAxisValue}
            tick={{ fill: chartColors.text, fontSize: 12 }}
            axisLine={{ stroke: chartColors.grid }}
            tickLine={{ stroke: chartColors.grid }}
          />
          {showTooltip && (
            <Tooltip 
              contentStyle={{
                backgroundColor: chartColors.tooltip.background,
                border: `1px solid ${chartColors.tooltip.border}`,
                borderRadius: '8px',
                color: chartColors.tooltip.text,
                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
              }}
            />
          )}
          {showLegend && (
            <Legend 
              wrapperStyle={{ color: chartColors.text }}
            />
          )}
          {areas.map((area) => (
            <Area
              key={area.dataKey}
              type={type}
              dataKey={area.dataKey}
              name={area.name}
              stackId={area.stackId}
              stroke={area.color}
              fill={area.color}
              fillOpacity={fillOpacity}
              strokeWidth={strokeWidth}
              dot={{ fill: area.color, strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6, stroke: area.color, strokeWidth: 2 }}
            />
          ))}
        </RechartsAreaChart>
      </ResponsiveContainer>
    </div>
  );
}

// Gradient area chart variant
export interface GradientAreaChartProps extends AreaChartProps {
  gradientStops?: Array<{
    offset: string;
    stopColor: string;
    stopOpacity: number;
  }>;
}

export function GradientAreaChart({
  gradientStops = [
    { offset: '5%', stopColor: '#3B82F6', stopOpacity: 0.8 },
    { offset: '95%', stopColor: '#3B82F6', stopOpacity: 0.1 }
  ],
  ...props
}: GradientAreaChartProps) {
  const gradientId = `gradient-${Math.random().toString(36).substr(2, 9)}`;

  return (
    <div className={props.className}>
      <ResponsiveContainer width="100%" height={props.height || 300}>
        <RechartsAreaChart data={props.data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              {gradientStops.map((stop, index) => (
                <stop
                  key={index}
                  offset={stop.offset}
                  stopColor={stop.stopColor}
                  stopOpacity={stop.stopOpacity}
                />
              ))}
            </linearGradient>
          </defs>
          <Area 
            {...props}
            fill={`url(#${gradientId})`}
          />
        </RechartsAreaChart>
      </ResponsiveContainer>
    </div>
  );
}