'use client';

import { useState, useEffect, useCallback } from 'react';
import { 
  mockRecentActivity,
  ActivityItem,
  getRecentActivity
} from '@/services/mock';

export interface UseActivityFeedOptions {
  limit?: number;
  refreshInterval?: number;
  autoRefresh?: boolean;
  severityFilter?: ActivityItem['severity'][];
  typeFilter?: ActivityItem['type'][];
}

export interface UseActivityFeedReturn {
  activities: ActivityItem[];
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  hasMore: boolean;
  loadMore: () => Promise<void>;
  lastUpdated: Date | null;
}

export function useActivityFeed(
  options: UseActivityFeedOptions = {}
): UseActivityFeedReturn {
  const {
    limit = 10,
    refreshInterval = 15000, // 15 seconds
    autoRefresh = true,
    severityFilter = [],
    typeFilter = []
  } = options;

  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const applyFilters = useCallback((items: ActivityItem[]): ActivityItem[] => {
    let filtered = items;
    
    if (severityFilter.length > 0) {
      filtered = filtered.filter(item => severityFilter.includes(item.severity));
    }
    
    if (typeFilter.length > 0) {
      filtered = filtered.filter(item => typeFilter.includes(item.type));
    }
    
    return filtered;
  }, [severityFilter, typeFilter]);

  const refresh = useCallback(async (): Promise<void> => {
    try {
      setLoading(true);
      setError(null);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 300));
      
      // In a real implementation, this would fetch from your API
      let recentActivities = getRecentActivity(limit * currentPage);
      
      // Apply filters
      recentActivities = applyFilters(recentActivities);
      
      // Simulate new activities by occasionally adding items
      if (Math.random() > 0.7) {
        const newActivity: ActivityItem = {
          id: `new-${Date.now()}`,
          type: Math.random() > 0.5 ? 'info' : 'warning',
          title: 'Real-time Update',
          message: 'New data quality event detected',
          time: 'Just now',
          severity: 'low',
          source: 'System Monitor',
          userId: 'system',
          userName: 'System'
        };
        recentActivities = [newActivity, ...recentActivities];
      }
      
      setActivities(recentActivities);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch activity feed');
    } finally {
      setLoading(false);
    }
  }, [limit, currentPage, applyFilters]);

  const loadMore = useCallback(async (): Promise<void> => {
    try {
      setLoading(true);
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const nextPage = currentPage + 1;
      let additionalActivities = mockRecentActivity.slice(
        activities.length, 
        activities.length + limit
      );
      
      // Apply filters
      additionalActivities = applyFilters(additionalActivities);
      
      setActivities(prev => [...prev, ...additionalActivities]);
      setCurrentPage(nextPage);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load more activities');
    } finally {
      setLoading(false);
    }
  }, [currentPage, limit, activities.length, applyFilters]);

  // Auto refresh effect
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      refresh();
    }, refreshInterval);

    return () => clearInterval(interval);
  }, [autoRefresh, refreshInterval, refresh]);

  // Initial load and filter change effect
  useEffect(() => {
    setCurrentPage(1);
    refresh();
  }, [severityFilter, typeFilter, limit]); // Removed refresh from dependencies to avoid infinite loop

  const hasMore = activities.length < mockRecentActivity.length && 
                  applyFilters(mockRecentActivity).length > activities.length;

  return {
    activities,
    loading,
    error,
    refresh,
    hasMore,
    loadMore,
    lastUpdated
  };
}