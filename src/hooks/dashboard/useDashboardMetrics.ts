'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { DashboardMetric } from '@/services/mock';
import { useOrganization } from '@/components/providers/organization-provider';

export interface UseDashboardMetricsOptions {
  refreshInterval?: number;
  autoRefresh?: boolean;
}

export interface UseDashboardMetricsReturn {
  metrics: DashboardMetric[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  lastUpdated: Date | null;
}

export function useDashboardMetrics(
  options: UseDashboardMetricsOptions = {}
): UseDashboardMetricsReturn {
  const {
    refreshInterval = 30000, // 30 seconds
    autoRefresh = false
  } = options;

  const { organization } = useOrganization();
  const [metrics, setMetrics] = useState<DashboardMetric[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // Use ref to store the current refresh function to avoid infinite loops
  const refreshRef = useRef<(() => Promise<void>) | null>(null);

  const refresh = useCallback(async (): Promise<void> => {
    if (!organization?.id) {
      console.warn('No organization available for fetching metrics');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      // Fetch real dashboard metrics via API
      const response = await fetch(`/api/dashboard/metrics?organizationId=${organization.id}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      setMetrics(data.metrics);
      setLastUpdated(new Date());
    } catch (err) {
      console.error('Error fetching dashboard metrics:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch metrics');
    } finally {
      setLoading(false);
    }
  }, [organization?.id]);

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

  // Initial load
  useEffect(() => {
    refreshRef.current?.();
  }, [organization?.id]);

  return {
    metrics,
    loading,
    error,
    refresh,
    lastUpdated
  };
}