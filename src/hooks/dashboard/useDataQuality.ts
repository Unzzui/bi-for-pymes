'use client';

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { DataSource } from '@/services/mock';
import { DataQualityScore } from '@/types';
import { useOrganization } from '@/components/providers/organization-provider';

export interface UseDataQualityOptions {
  refreshInterval?: number;
  autoRefresh?: boolean;
}

export interface UseDataQualityReturn {
  scores: DataQualityScore[];
  dataSources: DataSource[];
  topDataSources: DataSource[];
  connectedSources: DataSource[];
  disconnectedSources: DataSource[];
  overallScore: number;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  lastUpdated: Date | null;
}

export function useDataQuality(
  options: UseDataQualityOptions = {}
): UseDataQualityReturn {
  const {
    refreshInterval = 60000, // 1 minute
    autoRefresh = false
  } = options;

  const { organization } = useOrganization();
  const [scores, setScores] = useState<DataQualityScore[]>([]);
  const [dataSources, setDataSources] = useState<DataSource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // Use ref to store the current refresh function to avoid infinite loops
  const refreshRef = useRef<(() => Promise<void>) | null>(null);

  const refresh = useCallback(async (): Promise<void> => {
    if (!organization?.id) {
      console.warn('No organization available for fetching data quality');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      // Fetch real data quality scores and data sources via API
      const response = await fetch(`/api/dashboard/data-quality?organizationId=${organization.id}`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      setScores(data.scores);
      setDataSources(data.dataSources);
      setLastUpdated(new Date());
    } catch (err) {
      console.error('Error fetching data quality information:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch data quality information');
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

  // Computed values with memoization
  const topDataSources = useMemo(() => {
    return [...dataSources]
      .sort((a, b) => b.quality - a.quality)
      .slice(0, 5);
  }, [dataSources]);
  
  const connectedSources = useMemo(() => {
    return dataSources.filter(source => 
      source.status === 'connected' || source.status === 'syncing'
    );
  }, [dataSources]);
  
  const disconnectedSources = useMemo(() => {
    return dataSources.filter(source => 
      source.status === 'disconnected' || source.status === 'error'
    );
  }, [dataSources]);
  
  const overallScore = useMemo(() => {
    return scores.length > 0 ? Math.round(
      scores.reduce((sum, score) => sum + score.value, 0) / scores.length
    ) : 0;
  }, [scores]);

  return {
    scores,
    dataSources,
    topDataSources,
    connectedSources,
    disconnectedSources,
    overallScore,
    loading,
    error,
    refresh,
    lastUpdated
  };
}