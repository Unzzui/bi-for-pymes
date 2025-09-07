'use client';

import { 
  BarChart as RechartsBarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';
import { useTheme } from '@/hooks/use-theme';
import { cn } from '@/lib/utils';

export interface BarChartProps {
  data: Array<Record<string, any>>;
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
  layout?: 'horizontal' | 'vertical';
}

export function BarChart({
  data,
  loading = false,
  className,
  height = 300,
  showGrid = true,
  showLegend = false,
  showTooltip = true,
  colors = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))'],
  xAxisKey = 'name',
  yAxisKey = 'value',
  title,
  description,
  layout = 'vertical'
}: BarChartProps) {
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

  const formatValue = (value: number) => {
    if (value >= 1000000) {
      return `${(value / 1000000).toFixed(1)}M`;
    } else if (value >= 1000) {
      return `${(value / 1000).toFixed(1)}K`;
    }
    return value.toString();
  };

  const formatTooltipValue = (value: number, name: string) => {
    return [formatValue(value), name];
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
        <RechartsBarChart 
          data={data} 
          layout={layout}
          margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
        >
          {showGrid && (
            <CartesianGrid 
              strokeDasharray="3 3" 
              stroke={chartColors.grid}
              strokeOpacity={0.5}
            />
          )}
          <XAxis 
            type={layout === 'horizontal' ? 'number' : 'category'}
            dataKey={layout === 'horizontal' ? undefined : xAxisKey}
            tickFormatter={layout === 'horizontal' ? formatValue : undefined}
            tick={{ fill: chartColors.text, fontSize: 12 }}
            axisLine={{ stroke: chartColors.grid }}
            tickLine={{ stroke: chartColors.grid }}
          />
          <YAxis 
            type={layout === 'horizontal' ? 'category' : 'number'}
            dataKey={layout === 'horizontal' ? xAxisKey : undefined}
            tickFormatter={layout === 'horizontal' ? undefined : formatValue}
            tick={{ fill: chartColors.text, fontSize: 12 }}
            axisLine={{ stroke: chartColors.grid }}
            tickLine={{ stroke: chartColors.grid }}
            width={layout === 'horizontal' ? 80 : undefined}
          />
          {showTooltip && (
            <Tooltip 
              formatter={formatTooltipValue}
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
          <Bar 
            dataKey={yAxisKey} 
            fill={colors[0]}
            radius={layout === 'horizontal' ? [0, 4, 4, 0] : [4, 4, 0, 0]}
          />
        </RechartsBarChart>
      </ResponsiveContainer>
    </div>
  );
}

// Multi-bar chart variant
export interface MultiBarChartProps extends Omit<BarChartProps, 'yAxisKey'> {
  bars: Array<{
    dataKey: string;
    name: string;
    color: string;
  }>;
}

export function MultiBarChart({
  data,
  bars,
  loading = false,
  className,
  height = 300,
  showGrid = true,
  showLegend = true,
  showTooltip = true,
  xAxisKey = 'name',
  title,
  description,
  layout = 'vertical'
}: MultiBarChartProps) {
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

  const formatValue = (value: number) => {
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
        <RechartsBarChart 
          data={data} 
          layout={layout}
          margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
        >
          {showGrid && (
            <CartesianGrid 
              strokeDasharray="3 3" 
              stroke={chartColors.grid}
              strokeOpacity={0.5}
            />
          )}
          <XAxis 
            type={layout === 'horizontal' ? 'number' : 'category'}
            dataKey={layout === 'horizontal' ? undefined : xAxisKey}
            tickFormatter={layout === 'horizontal' ? formatValue : undefined}
            tick={{ fill: chartColors.text, fontSize: 12 }}
            axisLine={{ stroke: chartColors.grid }}
            tickLine={{ stroke: chartColors.grid }}
          />
          <YAxis 
            type={layout === 'horizontal' ? 'category' : 'number'}
            dataKey={layout === 'horizontal' ? xAxisKey : undefined}
            tickFormatter={layout === 'horizontal' ? undefined : formatValue}
            tick={{ fill: chartColors.text, fontSize: 12 }}
            axisLine={{ stroke: chartColors.grid }}
            tickLine={{ stroke: chartColors.grid }}
            width={layout === 'horizontal' ? 100 : undefined}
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
          {bars.map((bar) => (
            <Bar
              key={bar.dataKey}
              dataKey={bar.dataKey}
              name={bar.name}
              fill={bar.color}
              radius={layout === 'horizontal' ? [0, 4, 4, 0] : [4, 4, 0, 0]}
            />
          ))}
        </RechartsBarChart>
      </ResponsiveContainer>
    </div>
  );
}

// Stacked bar chart variant
export interface StackedBarChartProps extends MultiBarChartProps {
  stackId?: string;
}

export function StackedBarChart({
  data,
  bars,
  stackId = 'stack',
  loading = false,
  className,
  height = 300,
  showGrid = true,
  showLegend = true,
  showTooltip = true,
  xAxisKey = 'name',
  title,
  description,
  layout = 'vertical'
}: StackedBarChartProps) {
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

  const formatValue = (value: number) => {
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
        <RechartsBarChart 
          data={data} 
          layout={layout}
          margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
        >
          {showGrid && (
            <CartesianGrid 
              strokeDasharray="3 3" 
              stroke={chartColors.grid}
              strokeOpacity={0.5}
            />
          )}
          <XAxis 
            type={layout === 'horizontal' ? 'number' : 'category'}
            dataKey={layout === 'horizontal' ? undefined : xAxisKey}
            tickFormatter={layout === 'horizontal' ? formatValue : undefined}
            tick={{ fill: chartColors.text, fontSize: 12 }}
            axisLine={{ stroke: chartColors.grid }}
            tickLine={{ stroke: chartColors.grid }}
          />
          <YAxis 
            type={layout === 'horizontal' ? 'category' : 'number'}
            dataKey={layout === 'horizontal' ? xAxisKey : undefined}
            tickFormatter={layout === 'horizontal' ? undefined : formatValue}
            tick={{ fill: chartColors.text, fontSize: 12 }}
            axisLine={{ stroke: chartColors.grid }}
            tickLine={{ stroke: chartColors.grid }}
            width={layout === 'horizontal' ? 100 : undefined}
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
          {bars.map((bar) => (
            <Bar
              key={bar.dataKey}
              dataKey={bar.dataKey}
              name={bar.name}
              stackId={stackId}
              fill={bar.color}
              radius={layout === 'horizontal' ? [0, 4, 4, 0] : [4, 4, 0, 0]}
            />
          ))}
        </RechartsBarChart>
      </ResponsiveContainer>
    </div>
  );
}