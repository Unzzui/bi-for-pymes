'use client';

import { Database, CheckCircle, AlertCircle, XCircle, Clock } from 'lucide-react';
import { DataSource } from '@/services/mock';
import { cn } from '@/lib/utils';

export interface DataSourceStatusProps {
  dataSources: DataSource[];
  loading?: boolean;
  className?: string;
  showDetails?: boolean;
  title?: string;
}

export function DataSourceStatus({
  dataSources,
  loading = false,
  className,
  showDetails = true,
  title = 'Data Sources'
}: DataSourceStatusProps) {
  const getStatusIcon = (status: DataSource['status']) => {
    switch (status) {
      case 'connected':
        return <CheckCircle className="w-4 h-4 text-[hsl(var(--quality-excellent))]" />;
      case 'syncing':
        return <Clock className="w-4 h-4 text-[hsl(var(--chart-2))] animate-spin" />;
      case 'error':
        return <XCircle className="w-4 h-4 text-[hsl(var(--quality-critical))]" />;
      case 'disconnected':
      default:
        return <AlertCircle className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getStatusColor = (status: DataSource['status']) => {
    switch (status) {
      case 'connected':
        return 'text-[hsl(var(--quality-excellent))] bg-[hsl(var(--quality-excellent))]/10';
      case 'syncing':
        return 'text-[hsl(var(--chart-2))] bg-[hsl(var(--chart-2))]/10';
      case 'error':
        return 'text-[hsl(var(--quality-critical))] bg-[hsl(var(--quality-critical))]/10';
      case 'disconnected':
      default:
        return 'text-muted-foreground bg-muted';
    }
  };

  const getQualityColor = (quality: number) => {
    if (quality >= 90) return 'text-[hsl(var(--quality-excellent))]';
    if (quality >= 80) return 'text-[hsl(var(--quality-good))]';
    if (quality >= 70) return 'text-[hsl(var(--quality-fair))]';
    if (quality >= 60) return 'text-[hsl(var(--quality-poor))]';
    return 'text-[hsl(var(--quality-critical))]';
  };

  const statusCounts = dataSources.reduce((acc, source) => {
    acc[source.status] = (acc[source.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const connectedCount = statusCounts.connected || 0;
  const totalCount = dataSources.length;

  if (loading) {
    return (
      <div className={cn(
        'bg-card border border-border rounded-lg p-6',
        className
      )}>
        <div className="h-6 bg-muted rounded w-1/3 mb-4 animate-pulse" />
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 bg-muted rounded animate-pulse" />
                <div className="h-4 bg-muted rounded w-24 animate-pulse" />
              </div>
              <div className="h-6 bg-muted rounded w-16 animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={cn(
      'bg-card border border-border rounded-lg p-6',
      className
    )}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-card-foreground">
            {title}
          </h3>
          <p className="text-sm text-muted-foreground mt-1">
            {connectedCount} of {totalCount} connected
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Database className="w-5 h-5 text-muted-foreground" />
          <span className="text-sm font-medium text-muted-foreground">
            {totalCount}
          </span>
        </div>
      </div>

      {/* Status Overview */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="flex items-center gap-2 p-3 bg-[hsl(var(--quality-excellent))]/5 rounded-lg">
          <CheckCircle className="w-4 h-4 text-[hsl(var(--quality-excellent))]" />
          <div>
            <p className="text-sm font-medium text-[hsl(var(--quality-excellent))]">
              Connected
            </p>
            <p className="text-lg font-semibold text-[hsl(var(--quality-excellent))]">
              {connectedCount}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 p-3 bg-[hsl(var(--quality-critical))]/5 rounded-lg">
          <XCircle className="w-4 h-4 text-[hsl(var(--quality-critical))]" />
          <div>
            <p className="text-sm font-medium text-[hsl(var(--quality-critical))]">
              Issues
            </p>
            <p className="text-lg font-semibold text-[hsl(var(--quality-critical))]">
              {(statusCounts.error || 0) + (statusCounts.disconnected || 0)}
            </p>
          </div>
        </div>
      </div>

      {/* Data Sources List */}
      <div className="space-y-3">
        {dataSources.map((source) => (
          <div
            key={source.id}
            className="flex items-center justify-between p-3 border border-border rounded-lg hover:bg-accent/50 transition-colors"
          >
            <div className="flex items-center gap-3 flex-1 min-w-0">
              {getStatusIcon(source.status)}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-card-foreground truncate">
                  {source.name}
                </p>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="capitalize">{source.type}</span>
                  <span>•</span>
                  <span>Last sync: {source.lastSync}</span>
                  {source.recordCount && (
                    <>
                      <span>•</span>
                      <span>{source.recordCount.toLocaleString()} records</span>
                    </>
                  )}
                </div>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              {showDetails && (
                <div className="text-right">
                  <p className={cn(
                    'text-sm font-semibold',
                    getQualityColor(source.quality)
                  )}>
                    {source.quality}%
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Quality
                  </p>
                </div>
              )}
              
              <span className={cn(
                'inline-flex items-center px-2 py-1 rounded-full text-xs font-medium capitalize',
                getStatusColor(source.status)
              )}>
                {source.status}
              </span>
            </div>
          </div>
        ))}
      </div>

      {dataSources.length === 0 && (
        <div className="text-center py-8">
          <Database className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-muted-foreground">
            No data sources configured
          </p>
        </div>
      )}
    </div>
  );
}