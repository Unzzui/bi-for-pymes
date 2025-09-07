'use client';

import { 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  Radar, 
  ResponsiveContainer, 
  Tooltip, 
  Legend 
} from 'recharts';
import { useTheme } from '@/hooks/use-theme';
import { DataQualityScore } from '@/types';
import { cn } from '@/lib/utils';

export interface DataQualityRadarProps {
  scores: DataQualityScore[];
  loading?: boolean;
  className?: string;
  height?: number;
  showTooltip?: boolean;
  showGrid?: boolean;
  fillOpacity?: number;
  strokeWidth?: number;
  colors?: string[];
  title?: string;
  description?: string;
  maxValue?: number;
}

export function DataQualityRadar({
  scores,
  loading = false,
  className,
  height = 400,
  showTooltip = true,
  showGrid = true,
  fillOpacity = 0.3,
  strokeWidth = 2,
  colors = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))'],
  title,
  description,
  maxValue = 100
}: DataQualityRadarProps) {
  const { theme } = useTheme();
  
  const isDark = theme === 'dark';
  
  const chartColors = {
    grid: 'hsl(var(--muted-foreground) / 0.2)',
    text: 'hsl(var(--muted-foreground))',
    tooltip: {
      background: 'hsl(var(--popover))',
      border: 'hsl(var(--border))',
      text: 'hsl(var(--popover-foreground))'
    }
  };

  // Transform data for radar chart
  const radarData = scores.map(score => ({
    metric: score.metric.charAt(0).toUpperCase() + score.metric.slice(1),
    fullName: formatMetricName(score.metric),
    current: score.value,
    threshold: score.threshold,
    status: score.status
  }));

  function formatMetricName(metric: string): string {
    return metric.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
  }

  const formatTooltipValue = (value: number, name: string) => {
    if (name === 'current') {
      return [`${value}%`, 'Current Score'];
    }
    if (name === 'threshold') {
      return [`${value}%`, 'Threshold'];
    }
    return [value, name];
  };

  if (loading) {
    return (
      <div className={cn(
        "bg-card rounded-lg border border-border p-6",
        className
      )}>
        {title && (
          <div className="mb-4">
            <div className="h-6 bg-muted rounded w-1/2 animate-pulse"></div>
            {description && (
              <div className="h-4 bg-muted rounded w-2/3 mt-2 animate-pulse"></div>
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

  if (!scores || scores.length === 0) {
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
          className="flex items-center justify-center bg-muted rounded"
          style={{ height }}
        >
          <p className="text-muted-foreground">No data quality scores available</p>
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
      
      <div className="relative">
        <ResponsiveContainer width="100%" height={height}>
          <RadarChart data={radarData} margin={{ top: 20, right: 80, bottom: 20, left: 80 }}>
            {showGrid && (
              <PolarGrid 
                stroke={chartColors.grid}
                strokeOpacity={0.5}
              />
            )}
            <PolarAngleAxis 
              dataKey="metric" 
              tick={{ 
                fill: chartColors.text, 
                fontSize: 12,
                fontWeight: 500
              }}
              tickFormatter={(value) => value.length > 10 ? value.substring(0, 8) + '...' : value}
            />
            <PolarRadiusAxis
              angle={90}
              domain={[0, maxValue]}
              tick={{ 
                fill: chartColors.text, 
                fontSize: 10 
              }}
              tickCount={6}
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
                labelFormatter={(label) => `Data Quality: ${label}`}
              />
            )}
            <Legend 
              wrapperStyle={{ 
                color: chartColors.text,
                fontSize: '14px',
                paddingTop: '20px'
              }}
            />
            <Radar
              name="Current Score"
              dataKey="current"
              stroke={colors[0]}
              fill={colors[0]}
              fillOpacity={fillOpacity}
              strokeWidth={strokeWidth}
              dot={{ fill: colors[0], strokeWidth: 2, r: 4 }}
            />
            <Radar
              name="Threshold"
              dataKey="threshold"
              stroke={colors[1]}
              fill="none"
              strokeWidth={1}
              strokeDasharray="5 5"
              dot={false}
            />
          </RadarChart>
        </ResponsiveContainer>
        
        {/* Score summary in center (optional overlay) */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center bg-card/90 rounded-lg p-3 backdrop-blur-sm border">
            <div className="text-2xl font-bold text-card-foreground">
              {Math.round(scores.reduce((sum, score) => sum + score.value, 0) / scores.length)}%
            </div>
            <div className="text-xs text-muted-foreground">
              Overall Score
            </div>
          </div>
        </div>
      </div>

      {/* Detailed breakdown below chart */}
      <div className="mt-6 grid grid-cols-2 gap-4">
        {radarData.map((item, index) => {
          const statusColor = 
            item.status === 'excellent' ? 'text-green-600' :
            item.status === 'good' ? 'text-primary' :
            item.status === 'fair' ? 'text-yellow-600' :
            item.status === 'poor' ? 'text-orange-600' :
            'text-destructive';

          return (
            <div key={item.metric} className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground truncate">
                {item.fullName}
              </span>
              <div className="flex items-center gap-2">
                <span className={cn("font-semibold", statusColor)}>
                  {item.current}%
                </span>
                <span className="text-xs text-muted-foreground">
                  (Target: {item.threshold}%)
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Comparison radar chart for multiple datasets
export interface ComparisonRadarProps extends Omit<DataQualityRadarProps, 'scores'> {
  datasets: Array<{
    name: string;
    scores: DataQualityScore[];
    color: string;
  }>;
}

export function ComparisonRadar({
  datasets,
  loading = false,
  className,
  height = 400,
  showTooltip = true,
  showGrid = true,
  fillOpacity = 0.2,
  strokeWidth = 2,
  title,
  description,
  maxValue = 100
}: ComparisonRadarProps) {
  const { theme } = useTheme();
  
  const isDark = theme === 'dark';
  
  const chartColors = {
    grid: 'hsl(var(--muted-foreground) / 0.2)',
    text: 'hsl(var(--muted-foreground))',
    tooltip: {
      background: 'hsl(var(--popover))',
      border: 'hsl(var(--border))',
      text: 'hsl(var(--popover-foreground))'
    }
  };

  // Transform data for comparison
  const radarData = datasets[0]?.scores.map(score => {
    const dataPoint: any = {
      metric: score.metric.charAt(0).toUpperCase() + score.metric.slice(1),
      fullName: score.metric.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())
    };
    
    datasets.forEach(dataset => {
      const datasetScore = dataset.scores.find(s => s.metric === score.metric);
      dataPoint[dataset.name] = datasetScore?.value || 0;
    });
    
    return dataPoint;
  }) || [];

  if (loading) {
    return (
      <div className={cn(
        "bg-card rounded-lg border border-border p-6",
        className
      )}>
        {title && (
          <div className="mb-4">
            <div className="h-6 bg-muted rounded w-1/2 animate-pulse"></div>
            {description && (
              <div className="h-4 bg-muted rounded w-2/3 mt-2 animate-pulse"></div>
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
        <RadarChart data={radarData} margin={{ top: 20, right: 80, bottom: 20, left: 80 }}>
          {showGrid && (
            <PolarGrid 
              stroke={chartColors.grid}
              strokeOpacity={0.5}
            />
          )}
          <PolarAngleAxis 
            dataKey="metric" 
            tick={{ 
              fill: chartColors.text, 
              fontSize: 12,
              fontWeight: 500
            }}
          />
          <PolarRadiusAxis
            angle={90}
            domain={[0, maxValue]}
            tick={{ 
              fill: chartColors.text, 
              fontSize: 10 
            }}
            tickCount={6}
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
          <Legend 
            wrapperStyle={{ 
              color: chartColors.text,
              fontSize: '14px',
              paddingTop: '20px'
            }}
          />
          {datasets.map((dataset) => (
            <Radar
              key={dataset.name}
              name={dataset.name}
              dataKey={dataset.name}
              stroke={dataset.color}
              fill={dataset.color}
              fillOpacity={fillOpacity}
              strokeWidth={strokeWidth}
              dot={{ fill: dataset.color, strokeWidth: 2, r: 4 }}
            />
          ))}
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}