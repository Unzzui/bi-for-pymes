'use client';

import { useState, useMemo } from 'react';
import { Filter, RefreshCw, ChevronDown } from 'lucide-react';
import { ActivityItem } from './ActivityItem';
import { useActivityFeed } from '@/hooks/dashboard';
import { ActivityItem as ActivityItemType } from '@/services/mock';
import { cn } from '@/lib/utils';

export interface ActivityFeedProps {
  className?: string;
  title?: string;
  maxItems?: number;
  showFilters?: boolean;
  showRefresh?: boolean;
  autoRefresh?: boolean;
  variant?: 'default' | 'compact' | 'detailed';
  height?: number;
}

export function ActivityFeed({
  className,
  title = 'Recent Activity',
  maxItems = 10,
  showFilters = true,
  showRefresh = true,
  autoRefresh = true,
  variant = 'default',
  height = 400
}: ActivityFeedProps) {
  const [severityFilter, setSeverityFilter] = useState<ActivityItemType['severity'][]>([]);
  const [typeFilter, setTypeFilter] = useState<ActivityItemType['type'][]>([]);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const {
    activities,
    loading,
    error,
    refresh,
    hasMore,
    loadMore,
    lastUpdated
  } = useActivityFeed({
    limit: maxItems,
    autoRefresh,
    severityFilter,
    typeFilter
  });

  const displayActivities = useMemo(() => {
    return activities.slice(0, maxItems);
  }, [activities, maxItems]);

  const handleSeverityFilterChange = (severity: ActivityItemType['severity']) => {
    setSeverityFilter(prev => 
      prev.includes(severity) 
        ? prev.filter(s => s !== severity)
        : [...prev, severity]
    );
  };

  const handleTypeFilterChange = (type: ActivityItemType['type']) => {
    setTypeFilter(prev => 
      prev.includes(type) 
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  const clearFilters = () => {
    setSeverityFilter([]);
    setTypeFilter([]);
  };

  const hasActiveFilters = severityFilter.length > 0 || typeFilter.length > 0;

  if (error) {
    return (
      <div className={cn(
        "bg-card rounded-lg border border-border p-6",
        className
      )}>
        <div className="text-center">
          <p className="text-destructive mb-4">{error}</p>
          <button
            onClick={refresh}
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={cn(
      "bg-card rounded-lg border border-border",
      className
    )}>
      {/* Header */}
      <div className="flex items-center justify-between p-6 pb-4">
        <div>
          <h3 className="text-lg font-semibold text-card-foreground">
            {title}
          </h3>
          {lastUpdated && (
            <p className="text-sm text-muted-foreground mt-1">
              Last updated: {lastUpdated.toLocaleTimeString()}
            </p>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          {showFilters && (
            <div className="relative">
              <button
                onClick={() => setIsFilterOpen(!isFilterOpen)}
                className={cn(
                  "inline-flex items-center gap-2 px-3 py-1.5 text-sm border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-accent hover:text-accent-foreground transition-colors",
                  hasActiveFilters && "bg-blue-50 border-blue-200 text-blue-700 dark:bg-blue-900/20 dark:border-blue-700 dark:text-blue-300"
                )}
              >
                <Filter className="w-4 h-4" />
                Filters
                {hasActiveFilters && (
                  <span className="bg-blue-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {severityFilter.length + typeFilter.length}
                  </span>
                )}
                <ChevronDown className={cn(
                  "w-4 h-4 transition-transform",
                  isFilterOpen && "rotate-180"
                )} />
              </button>
              
              {isFilterOpen && (
                <div className="absolute right-0 top-full mt-2 w-64 bg-card border border-gray-200 dark:border-gray-600 rounded-lg shadow-lg z-10 p-4">
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-medium text-card-foreground mb-2">
                        Severity
                      </h4>
                      <div className="space-y-2">
                        {(['critical', 'high', 'medium', 'low'] as const).map(severity => (
                          <label key={severity} className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={severityFilter.includes(severity)}
                              onChange={() => handleSeverityFilterChange(severity)}
                              className="rounded border-border"
                            />
                            <span className="text-sm text-card-foreground capitalize">
                              {severity}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="text-sm font-medium text-card-foreground mb-2">
                        Type
                      </h4>
                      <div className="space-y-2">
                        {(['success', 'warning', 'error', 'alert', 'info'] as const).map(type => (
                          <label key={type} className="flex items-center gap-2">
                            <input
                              type="checkbox"
                              checked={typeFilter.includes(type)}
                              onChange={() => handleTypeFilterChange(type)}
                              className="rounded border-border"
                            />
                            <span className="text-sm text-card-foreground capitalize">
                              {type}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                    
                    <div className="flex gap-2 pt-2 border-t border-gray-200 dark:border-gray-600">
                      <button
                        onClick={clearFilters}
                        className="flex-1 px-3 py-1.5 text-sm text-muted-foreground border border-gray-200 dark:border-gray-600 rounded hover:bg-accent hover:text-accent-foreground transition-colors"
                      >
                        Clear
                      </button>
                      <button
                        onClick={() => setIsFilterOpen(false)}
                        className="flex-1 px-3 py-1.5 text-sm bg-primary text-white rounded hover:bg-primary/90 transition-colors"
                      >
                        Apply
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
          
          {showRefresh && (
            <button
              onClick={refresh}
              disabled={loading}
              className="inline-flex items-center gap-2 px-3 py-1.5 text-sm text-muted-foreground border border-gray-200 dark:border-gray-600 rounded-lg hover:bg-accent hover:text-accent-foreground transition-colors disabled:opacity-50"
            >
              <RefreshCw className={cn(
                "w-4 h-4",
                loading && "animate-spin"
              )} />
              Refresh
            </button>
          )}
        </div>
      </div>

      {/* Activity List */}
      <div 
        className="px-6 pb-6 overflow-y-auto"
        style={{ maxHeight: height }}
      >
        {loading && activities.length === 0 ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 bg-muted rounded-full"></div>
                  <div className="flex-1">
                    <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-muted rounded w-1/2"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : displayActivities.length > 0 ? (
          <div className="space-y-1">
            {displayActivities.map((activity) => (
              <ActivityItem
                key={activity.id}
                activity={activity}
                variant={variant}
              />
            ))}
            
            {hasMore && (
              <div className="pt-4 text-center">
                <button
                  onClick={loadMore}
                  disabled={loading}
                  className="inline-flex items-center gap-2 px-4 py-2 text-sm text-primary hover:text-primary/80 disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Loading...
                    </>
                  ) : (
                    'Load more activities'
                  )}
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-muted-foreground">
              {hasActiveFilters 
                ? 'No activities match the current filters' 
                : 'No recent activity'
              }
            </p>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="mt-2 text-sm text-primary hover:text-primary/80"
              >
                Clear filters
              </button>
            )}
          </div>
        )}
      </div>

      {/* Click outside handler for filter dropdown */}
      {isFilterOpen && (
        <div
          className="fixed inset-0 z-0"
          onClick={() => setIsFilterOpen(false)}
        />
      )}
    </div>
  );
}