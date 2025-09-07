'use client';

import * as React from 'react';
import { 
  LineChart as RechartsLineChart, 
  Line, 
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

export interface SmartLineChartProps {
  data: any[];
  loading?: boolean;
  className?: string;
  height?: number;
  showGrid?: boolean;
  showLegend?: boolean;
  showTooltip?: boolean;
  strokeWidth?: number;
  colors?: string[];
  title?: string;
  description?: string;
}

export function SmartLineChart({
  data,
  loading = false,
  className,
  height = 300,
  showGrid = true,
  showLegend = false,
  showTooltip = true,
  strokeWidth = 2,
  colors = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))'],
  title,
  description
}: SmartLineChartProps) {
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
    console.log('📊 LineChart Analysis:', result);
    return result;
  }, [data]);

  // Obtener mapeos de campos
  const { xField, yField, yFields } = React.useMemo(() => {
    if (!analysis) return { xField: 'x', yField: 'value', yFields: [] };

    const mappings = analysis.recommendedMappings;
    
    // Campo X (temporal preferido, categórico como fallback)
    const xField = mappings.period || mappings.x || mappings.category || 
                   analysis.temporalFields[0]?.field ||
                   analysis.categoricalFields[0]?.field ||
                   Object.keys(data[0] || {})[0] || 'x';

    // Campo Y principal
    const primaryYField = mappings.value || mappings.y ||
                         analysis.numericFields[0]?.field ||
                         Object.keys(data[0] || {}).find(key => 
                           typeof data[0][key] === 'number' || !isNaN(Number(data[0][key]))
                         ) || 'value';

    // Múltiples campos Y (para líneas múltiples)
    const allNumericFields = analysis.numericFields
      .filter(f => f.confidence > 0.5)
      .map(f => f.field);

    return {
      xField,
      yField: primaryYField,
      yFields: allNumericFields.length > 1 ? allNumericFields : [primaryYField]
    };
  }, [analysis, data]);

  // Format data for display
  const formatXAxisValue = (value: string | number) => {
    if (!value) return '';
    
    const str = String(value);
    
    // Try to parse as date
    const date = new Date(str);
    if (!isNaN(date.getTime())) {
      return date.toLocaleDateString('es-ES', { month: 'short', day: 'numeric' });
    }
    
    // Si es formato YYYY-MM
    if (/^\d{4}-\d{2}$/.test(str)) {
      const [year, month] = str.split('-');
      const monthNames = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 
                         'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
      return monthNames[parseInt(month) - 1] || str;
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
    const date = new Date(label);
    if (!isNaN(date.getTime())) {
      return date.toLocaleDateString('es-ES', { 
        year: 'numeric',
        month: 'long', 
        day: 'numeric' 
      });
    }
    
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
          <CardTitle>{title || "Gráfico de Líneas"}</CardTitle>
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
        <CardTitle>{title || "Gráfico de Líneas"}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
        
        {/* Debug info (remover en producción) */}
        <div className="text-xs text-muted-foreground">
          📊 X: {xField} | Y: {yFields.join(', ')} | Filas: {data.length}
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={height}>
          <RechartsLineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            {showGrid && (
              <CartesianGrid 
                strokeDasharray="3 3" 
                stroke={chartColors.grid}
                strokeOpacity={0.5}
              />
            )}
            <XAxis 
              dataKey={xField}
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
            {showLegend && yFields.length > 1 && (
              <Legend 
                wrapperStyle={{ color: chartColors.text }}
              />
            )}
            
            {/* Renderizar líneas para cada campo Y */}
            {yFields.map((fieldName, index) => (
              <Line 
                key={fieldName}
                type="monotone" 
                dataKey={fieldName} 
                name={fieldName.replace(/_/g, ' ').split(' ').map(w => 
                  w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                stroke={colors[index % colors.length]} 
                strokeWidth={strokeWidth}
                dot={{ fill: colors[index % colors.length], strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6, stroke: colors[index % colors.length], strokeWidth: 2 }}
                connectNulls={false}
              />
            ))}
          </RechartsLineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}