'use client';

import * as React from 'react';
import { 
  PieChart as RechartsPieChart, 
  Pie, 
  Cell,
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useTheme } from '@/hooks/use-theme';
import { analyzeData } from '@/lib/smart-data-analyzer';
import { cn } from '@/lib/utils';

export interface SmartPieChartProps {
  data: any[];
  loading?: boolean;
  className?: string;
  height?: number;
  showLegend?: boolean;
  showTooltip?: boolean;
  colors?: string[];
  title?: string;
  description?: string;
  innerRadius?: number;
  outerRadius?: number;
}

export function SmartPieChart({
  data,
  loading = false,
  className,
  height = 300,
  showLegend = true,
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
  innerRadius = 0,
  outerRadius = 80
}: SmartPieChartProps) {
  const { theme } = useTheme();
  
  const isDark = theme === 'dark';

  // 🧠 Análisis inteligente de datos
  const analysis = React.useMemo(() => {
    if (!data || data.length === 0) return null;
    const result = analyzeData(data);
    console.log('🥧 PieChart Analysis:', result);
    return result;
  }, [data]);

  // Obtener mapeos de campos
  const { categoryField, valueField, transformedData } = React.useMemo(() => {
    if (!analysis) return { categoryField: 'name', valueField: 'value', transformedData: [] };

    const mappings = analysis.recommendedMappings;
    
    // Campo de categoría
    const categoryField = mappings.category ||
                         analysis.categoricalFields[0]?.field ||
                         Object.keys(data[0] || {}).find(key => 
                           typeof data[0][key] === 'string' && !data[0][key].startsWith('var(--')
                         ) || 'name';

    // Campo de valor
    const valueField = mappings.value || mappings.y ||
                      analysis.numericFields[0]?.field ||
                      Object.keys(data[0] || {}).find(key => 
                        typeof data[0][key] === 'number' || !isNaN(Number(data[0][key]))
                      ) || 'value';

    // Transformar datos al formato requerido por PieChart
    const transformedData = data.map((item, index) => ({
      name: String(item[categoryField] || `Categoría ${index + 1}`),
      value: Number(item[valueField]) || 0,
      fill: item.fill || colors[index % colors.length],
      originalData: item
    }));

    return { categoryField, valueField, transformedData };
  }, [analysis, data, colors]);

  const formatTooltipValue = (value: number, name: string) => {
    const total = transformedData.reduce((sum, item) => sum + item.value, 0);
    const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : '0.0';
    
    const formatted = new Intl.NumberFormat('es-ES', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    }).format(value);
    
    return [`${formatted} (${percentage}%)`, name];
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
          <CardTitle>{title || "Gráfico Circular"}</CardTitle>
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
        <CardTitle>{title || "Gráfico Circular"}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
        
        {/* Debug info (remover en producción) */}
        <div className="text-xs text-muted-foreground">
          🥧 Categoría: {categoryField} | Valor: {valueField} | Items: {transformedData.length}
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={height}>
          <RechartsPieChart>
            <Pie
              data={transformedData}
              cx="50%"
              cy="50%"
              innerRadius={innerRadius}
              outerRadius={outerRadius}
              paddingAngle={2}
              dataKey="value"
            >
              {transformedData.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={entry.fill}
                />
              ))}
            </Pie>
            {showTooltip && (
              <Tooltip 
                formatter={formatTooltipValue}
                contentStyle={{
                  backgroundColor: 'hsl(var(--popover))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                  color: 'hsl(var(--popover-foreground))',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
                }}
              />
            )}
            {showLegend && (
              <Legend 
                wrapperStyle={{ color: 'hsl(var(--foreground))' }}
              />
            )}
          </RechartsPieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}