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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useTheme } from '@/hooks/use-theme';
import { analyzeData } from '@/lib/smart-data-analyzer';
import { cn } from '@/lib/utils';
import * as React from 'react';

export interface SmartBarChartProps {
  data: any[];
  loading?: boolean;
  className?: string;
  height?: number;
  showGrid?: boolean;
  showLegend?: boolean;
  showTooltip?: boolean;
  colors?: string[];
  title?: string;
  description?: string;
  layout?: 'horizontal' | 'vertical';
}

export function SmartBarChart({
  data,
  loading = false,
  className,
  height = 300,
  showGrid = true,
  showLegend = false,
  showTooltip = true,
  colors = [
    'hsl(var(--chart-1))', 
    'hsl(var(--chart-2))', 
    'hsl(var(--chart-3))', 
    'hsl(var(--chart-4))',
    'hsl(var(--chart-5))'
  ],
  title,
  description,
  layout = 'vertical'
}: SmartBarChartProps) {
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

  // 🧠 Análisis inteligente de datos
  const analysis = React.useMemo(() => {
    if (!data || data.length === 0) return null;
    const result = analyzeData(data);
    console.log('📊 BarChart Analysis:', result);
    return result;
  }, [data]);

  // Obtener mapeos de campos
  const { xField, yFields } = React.useMemo(() => {
    if (!analysis) return { xField: 'x', yFields: ['value'] };

    const mappings = analysis.recommendedMappings;
    
    // Campo X (categórico preferido, temporal como fallback)
    const xField = mappings.category || mappings.x || mappings.period ||
                   analysis.categoricalFields[0]?.field ||
                   analysis.temporalFields[0]?.field ||
                   Object.keys(data[0] || {})[0] || 'x';

    // Campos Y (múltiples barras si hay varios campos numéricos)
    const allNumericFields = analysis.numericFields
      .filter(f => f.confidence > 0.5)
      .map(f => f.field);

    const yFields = allNumericFields.length > 0 ? allNumericFields : ['value'];

    return { xField, yFields };
  }, [analysis, data]);

  const formatXAxisValue = (value: string | number) => {
    if (!value) return '';
    
    const str = String(value);
    
    // Si es formato YYYY-MM
    if (/^\d{4}-\d{2}$/.test(str)) {
      const [year, month] = str.split('-');
      const monthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 
                         'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
      return monthNames[parseInt(month) - 1] || str;
    }
    
    // Truncar strings largos
    if (str.length > 10) {
      return str.substring(0, 10) + '...';
    }
    
    return str;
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
    const formatted = new Intl.NumberFormat('es-ES', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    }).format(value);
    
    // Formatear nombre del campo
    const formattedName = name.replace(/_/g, ' ').split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
    
    return [formatted, formattedName];
  };

  const formatTooltipLabel = (label: string) => {
    // Si es formato YYYY-MM
    if (/^\d{4}-\d{2}$/.test(label)) {
      const [year, month] = label.split('-');
      const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 
                         'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
      return `${monthNames[parseInt(month) - 1]} ${year}`;
    }
    
    return label;
  };

  if (loading) {
    return (
      <Card className={cn("h-full", className)}>
        <CardHeader>
          <div className="h-6 bg-muted rounded w-1/3 animate-pulse"></div>
          {description && (
            <div className="h-4 bg-muted rounded w-1/2 mt-2 animate-pulse"></div>
          )}
        </CardHeader>
        <CardContent>
          <div 
            className="bg-muted rounded animate-pulse"
            style={{ height }}
          />
        </CardContent>
      </Card>
    );
  }

  if (!data || data.length === 0) {
    return (
      <Card className={cn("h-full", className)}>
        <CardHeader>
          <CardTitle>{title || "Gráfico de Barras"}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
        <CardContent>
          <div 
            className="flex items-center justify-center bg-muted rounded"
            style={{ height }}
          >
            <p className="text-muted-foreground">No hay datos disponibles</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={cn("h-full", className)}>
      <CardHeader>
        <CardTitle>{title || "Gráfico de Barras"}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
        
        {/* Debug info (remover en producción) */}
        <div className="text-xs text-muted-foreground">
          📊 X: {xField} | Y: {yFields.join(', ')} | Filas: {data.length}
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={height}>
          <RechartsBarChart 
            data={data} 
            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
            layout={layout}
          >
            {showGrid && (
              <CartesianGrid 
                strokeDasharray="3 3" 
                stroke={chartColors.grid}
                strokeOpacity={0.5}
              />
            )}
            
            {layout === 'vertical' ? (
              <>
                <XAxis 
                  dataKey={xField}
                  tickFormatter={formatXAxisValue}
                  tick={{ fill: chartColors.text, fontSize: 12 }}
                  axisLine={{ stroke: chartColors.grid }}
                  tickLine={{ stroke: chartColors.grid }}
                  angle={-45}
                  textAnchor="end"
                />
                <YAxis 
                  tickFormatter={formatYAxisValue}
                  tick={{ fill: chartColors.text, fontSize: 12 }}
                  axisLine={{ stroke: chartColors.grid }}
                  tickLine={{ stroke: chartColors.grid }}
                />
              </>
            ) : (
              <>
                <XAxis 
                  type="number"
                  tickFormatter={formatYAxisValue}
                  tick={{ fill: chartColors.text, fontSize: 12 }}
                  axisLine={{ stroke: chartColors.grid }}
                  tickLine={{ stroke: chartColors.grid }}
                />
                <YAxis 
                  type="category"
                  dataKey={xField}
                  tickFormatter={formatXAxisValue}
                  tick={{ fill: chartColors.text, fontSize: 12 }}
                  axisLine={{ stroke: chartColors.grid }}
                  tickLine={{ stroke: chartColors.grid }}
                />
              </>
            )}
            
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
            {showLegend && yFields.length > 1 && (
              <Legend 
                wrapperStyle={{ color: chartColors.text }}
              />
            )}
            
            {/* Renderizar barras para cada campo Y */}
            {yFields.map((fieldName, index) => (
              <Bar
                key={fieldName}
                dataKey={fieldName}
                name={fieldName.replace(/_/g, ' ').split(' ').map(w => 
                  w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                fill={colors[index % colors.length]}
                radius={[4, 4, 0, 0]}
              />
            ))}
          </RechartsBarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}