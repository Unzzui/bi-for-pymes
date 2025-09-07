'use client';

import { 
  PieChart as RechartsPieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';
import { useTheme } from '@/hooks/use-theme';
import { cn } from '@/lib/utils';

export interface PieChartData {
  name: string;
  value: number;
  fill?: string;
  label?: string;
}

export interface PieChartProps {
  data: PieChartData[];
  loading?: boolean;
  className?: string;
  height?: number;
  showLegend?: boolean;
  showTooltip?: boolean;
  showLabels?: boolean;
  colors?: string[];
  title?: string;
  description?: string;
  innerRadius?: number;
  outerRadius?: number;
  startAngle?: number;
  endAngle?: number;
}

const DEFAULT_COLORS = [
  'hsl(var(--chart-1))', // Blue
  'hsl(var(--chart-2))', // Emerald
  'hsl(var(--chart-3))', // Amber
  'hsl(var(--chart-4))', // Red
  'hsl(var(--chart-5))', // Violet
  'hsl(32 95% 44%)', // Orange
  'hsl(188 95% 43%)', // Cyan
  'hsl(84 81% 44%)', // Lime
  'hsl(326 78% 60%)', // Pink
  'hsl(244 71% 65%)'  // Indigo
];

export function PieChart({
  data,
  loading = false,
  className,
  height = 300,
  showLegend = true,
  showTooltip = true,
  showLabels = false,
  colors = DEFAULT_COLORS,
  title,
  description,
  innerRadius = 0,
  outerRadius = 80,
  startAngle = 90,
  endAngle = -270
}: PieChartProps) {
  const { theme } = useTheme();
  
  const isDark = theme === 'dark';
  
  const chartColors = {
    text: 'hsl(var(--muted-foreground))',
    tooltip: {
      background: 'hsl(var(--popover))',
      border: 'hsl(var(--border))',
      text: 'hsl(var(--popover-foreground))'
    }
  };

  // Prepare data with colors
  const chartData = data.map((item, index) => ({
    ...item,
    fill: item.fill || colors[index % colors.length]
  }));

  const formatTooltipValue = (value: number) => {
    const total = data.reduce((sum, item) => sum + item.value, 0);
    const percentage = ((value / total) * 100).toFixed(1);
    return [`${value} (${percentage}%)`, ''];
  };

  const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    if (percent < 0.05) return null; // Hide labels for very small slices

    return (
      <text 
        x={x} 
        y={y} 
        fill={chartColors.text}
        textAnchor={x > cx ? 'start' : 'end'} 
        dominantBaseline="central"
        fontSize="12"
        fontWeight="500"
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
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
        <RechartsPieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={showLabels ? renderCustomLabel : false}
            outerRadius={outerRadius}
            innerRadius={innerRadius}
            fill="#8884d8"
            dataKey="value"
            startAngle={startAngle}
            endAngle={endAngle}
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.fill} />
            ))}
          </Pie>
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
              wrapperStyle={{ 
                color: chartColors.text,
                fontSize: '14px'
              }}
            />
          )}
        </RechartsPieChart>
      </ResponsiveContainer>
    </div>
  );
}

// Donut chart variant
export interface DonutChartProps extends PieChartProps {
  centerContent?: React.ReactNode;
}

export function DonutChart({
  centerContent,
  ...props
}: DonutChartProps) {
  return (
    <div className="relative">
      <PieChart
        {...props}
        innerRadius={60}
        outerRadius={80}
      />
      {centerContent && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center">
            {centerContent}
          </div>
        </div>
      )}
    </div>
  );
}

// Semi-circle chart variant
export function SemiCircleChart(props: PieChartProps) {
  return (
    <PieChart
      {...props}
      startAngle={180}
      endAngle={0}
      height={(props.height || 300) / 1.5}
    />
  );
}

// Custom legend component
export interface CustomLegendProps {
  data: PieChartData[];
  colors: string[];
  className?: string;
}

export function CustomLegend({ 
  data, 
  colors, 
  className 
}: CustomLegendProps) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  
  return (
    <div className={cn("space-y-2", className)}>
      {data.map((item, index) => {
        const color = item.fill || colors[index % colors.length];
        const percentage = ((item.value / total) * 100).toFixed(1);
        
        return (
          <div key={item.name} className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div 
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{ backgroundColor: color }}
              />
              <span className="text-sm text-card-foreground">
                {item.label || item.name}
              </span>
            </div>
            <div className="text-right">
              <span className="text-sm font-medium text-card-foreground">
                {item.value}
              </span>
              <span className="text-xs text-muted-foreground ml-1">
                ({percentage}%)
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}