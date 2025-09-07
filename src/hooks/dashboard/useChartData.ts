'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { ChartDataPoint } from '@/services/mock';
import { useOrganization } from '@/components/providers/organization-provider';

export type ChartType = 
  | 'qualityTrend'        // Ventas diarias (millones CLP)
  | 'recordsProcessed'    // Productos más vendidos
  | 'errorTrend'          // Rendimiento vendedores
  | 'sourceComparison'    // Sistemas empresariales
  | 'qualityDistribution' // Ventas por categoría
  | 'flujoCaja'          // Flujo de caja diario
  | 'topClientes'        // Top clientes
  | 'costosOperacionales'; // Costos por categoría

export interface UseChartDataOptions {
  chartType: ChartType;
  timeRange?: number; // days
  refreshInterval?: number;
  autoRefresh?: boolean;
}

export interface ChartData {
  qualityTrend: ChartDataPoint[];
  recordsProcessed: ChartDataPoint[];
  errorTrend: ChartDataPoint[];
  sourceComparison: Array<{
    name: string;
    quality: number;
    records: number;
    errors: number;
  }>;
  qualityDistribution: Array<{
    name: string;
    value: number;
    fill: string;
  }>;
}

export interface UseChartDataReturn {
  data: ChartData[ChartType];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  lastUpdated: Date | null;
}

export function useChartData(
  options: UseChartDataOptions
): UseChartDataReturn {
  const {
    chartType,
    timeRange = 30,
    refreshInterval = 60000, // 1 minute
    autoRefresh = false
  } = options;

  const { organization } = useOrganization();
  const [data, setData] = useState<ChartData[ChartType]>([] as ChartData[ChartType]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // Use ref to store the current refresh function to avoid infinite loops
  const refreshRef = useRef<(() => Promise<void>) | null>(null);

  const refresh = useCallback(async (): Promise<void> => {
    if (!organization?.id) {
      console.warn('No organization available for fetching chart data');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      // Fetch chart data via API
      const response = await fetch(
        `/api/dashboard/charts?organizationId=${organization.id}&chartType=${chartType}&timeRange=${timeRange}`
      );
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      setData(result.data);
      setLastUpdated(new Date());
    } catch (err) {
      console.error('Error fetching chart data:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch chart data');
    } finally {
      setLoading(false);
    }
  }, [chartType, organization?.id, timeRange]);

  // Update ref with current refresh function
  useEffect(() => {
    refreshRef.current = refresh;
  });

  // Auto refresh effect
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      refreshRef.current?.();
    }, refreshInterval);

    return () => clearInterval(interval);
  }, [autoRefresh, refreshInterval]);

  // Initial load and chart type/timeRange change effect
  useEffect(() => {
    refreshRef.current?.();
  }, [chartType, timeRange, organization?.id]);

  return {
    data,
    loading,
    error,
    refresh,
    lastUpdated
  };
}

// Hook for multiple charts at once
export function useMultipleCharts(
  chartTypes: ChartType[],
  options: Omit<UseChartDataOptions, 'chartType'> = {}
) {
  const { organization } = useOrganization();
  const [chartsData, setChartsData] = useState<Partial<ChartData>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // Use ref to store the current refresh function to avoid infinite loops
  const refreshRef = useRef<(() => Promise<void>) | null>(null);

  const refresh = useCallback(async (): Promise<void> => {
    if (!organization?.id) {
      console.warn('No organization available for fetching multiple charts data');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const newChartsData: Partial<ChartData> = {};
      
      // Fetch all chart data in parallel for better performance
      const promises = chartTypes.map(chartType => 
        fetch(
          `/api/dashboard/charts?organizationId=${organization.id}&chartType=${chartType}&timeRange=${options.timeRange || 30}`
        ).then(res => ({ chartType, response: res }))
      );
      
      const responses = await Promise.all(promises);
      
      for (const { chartType, response } of responses) {
        if (response.ok) {
          const result = await response.json();
          (newChartsData as any)[chartType] = result.data;
        } else {
          console.error(`Failed to fetch ${chartType} data:`, response.status);
        }
      }
      
      setChartsData(newChartsData);
      setLastUpdated(new Date());
    } catch (err) {
      console.error('Error fetching multiple charts data:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch charts data');
    } finally {
      setLoading(false);
    }
  }, [chartTypes, organization?.id, options.timeRange]);

  // Update ref with current refresh function
  useEffect(() => {
    refreshRef.current = refresh;
  });

  // Auto refresh effect
  useEffect(() => {
    if (!options.autoRefresh) return;

    const interval = setInterval(() => {
      refreshRef.current?.();
    }, options.refreshInterval || 60000);

    return () => clearInterval(interval);
  }, [options.autoRefresh, options.refreshInterval]);

  // Initial load  
  useEffect(() => {
    refreshRef.current?.();
  }, [JSON.stringify(chartTypes), options.timeRange, organization?.id]);

  return {
    chartsData,
    loading,
    error,
    refresh,
    lastUpdated
  };
}