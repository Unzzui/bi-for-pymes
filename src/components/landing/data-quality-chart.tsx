'use client';

import React from 'react';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

const chartData = [
  { metric: "Ventas", before: 35, after: 92 },
  { metric: "Inventario", before: 28, after: 89 },
  { metric: "Clientes", before: 42, after: 94 },
  { metric: "Finanzas", before: 31, after: 96 },
  { metric: "Reportes", before: 25, after: 91 },
];

const chartConfig = {
  before: {
    label: "Excel caótico",
    color: "hsl(var(--muted-foreground))",
  },
  after: {
    label: "Dashboard BI",  
    color: "hsl(var(--primary))",
  },
} satisfies ChartConfig;

export function DataQualityChart() {
  return (
    <div className="w-full relative p-6">
      <div className="relative">
        <ChartContainer config={chartConfig} className="min-h-[280px] w-full">
          <BarChart 
            data={chartData} 
            margin={{ top: 20, right: 20, bottom: 60, left: 20 }}
            barCategoryGap="25%"
          >
            <CartesianGrid 
              vertical={false} 
              strokeDasharray="3 3" 
              stroke="currentColor" 
              opacity={0.2}
            />
            <XAxis
              dataKey="metric"
              tickLine={false}
              tickMargin={12}
              axisLine={false}
              fontSize={12}
              fontWeight={500}
              tick={{ fill: 'currentColor', opacity: 0.7 }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              fontSize={11}
              tick={{ fill: 'currentColor', opacity: 0.7 }}
              tickFormatter={(value) => `${value}%`}
            />
            <ChartTooltip 
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm p-3 rounded-lg shadow-xl border border-slate-200/50 dark:border-slate-700/50">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100 mb-2">{label}</p>
                      {payload.map((entry, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <div 
                            className="w-3 h-3 rounded" 
                            style={{ backgroundColor: entry.color }}
                          ></div>
                          <span className="text-sm text-slate-700 dark:text-slate-300">
                            {entry.name}: {entry.value}%
                          </span>
                        </div>
                      ))}
                    </div>
                  );
                }
                return null;
              }}
              cursor={false}
            />
            <Bar 
              dataKey="before" 
              fill="#94a3b8"
              radius={[4, 4, 0, 0]}
              maxBarSize={32}
            />
            <Bar 
              dataKey="after" 
              fill="hsl(var(--primary))"
              radius={[4, 4, 0, 0]}
              maxBarSize={32}
            />
          </BarChart>
        </ChartContainer>
      </div>
    </div>
  );
}