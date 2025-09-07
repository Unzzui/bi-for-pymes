'use client';

import { AlertTriangle, XCircle, AlertCircle, Clock, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface Alert {
  id: string;
  type: 'critical' | 'high' | 'medium' | 'low';
  title: string;
  message: string;
  source: string;
  timestamp: string;
  resolved?: boolean;
  category: 'data_quality' | 'connection' | 'performance' | 'security';
}

export interface AlertsWidgetProps {
  alerts: Alert[];
  loading?: boolean;
  className?: string;
  title?: string;
  maxAlerts?: number;
  showResolved?: boolean;
  onResolve?: (alertId: string) => void;
  onViewAll?: () => void;
}

// Mock alerts data
const mockAlerts: Alert[] = [
  {
    id: '1',
    type: 'critical',
    title: 'Data Quality Below Threshold',
    message: 'Customer Database quality dropped to 67% - below minimum threshold of 80%',
    source: 'Customer Database',
    timestamp: '2024-01-15T10:30:00Z',
    category: 'data_quality'
  },
  {
    id: '2',
    type: 'high',
    title: 'Connection Failed',
    message: 'Unable to connect to External API - authentication error',
    source: 'External API',
    timestamp: '2024-01-15T09:15:00Z',
    category: 'connection'
  },
  {
    id: '3',
    type: 'medium',
    title: 'High Error Rate',
    message: 'Error rate increased to 2.3% in Sales Pipeline - investigating cause',
    source: 'Sales Pipeline',
    timestamp: '2024-01-15T08:45:00Z',
    category: 'data_quality'
  },
  {
    id: '4',
    type: 'low',
    title: 'Sync Delay',
    message: 'Marketing Analytics sync delayed by 15 minutes',
    source: 'Marketing Analytics',
    timestamp: '2024-01-15T08:30:00Z',
    category: 'performance'
  }
];

export function AlertsWidget({
  alerts = mockAlerts,
  loading = false,
  className,
  title = 'Data Quality Alerts',
  maxAlerts = 5,
  showResolved = false,
  onResolve,
  onViewAll
}: AlertsWidgetProps) {
  const getAlertIcon = (type: Alert['type']) => {
    switch (type) {
      case 'critical':
        return <XCircle className="w-4 h-4 text-[hsl(var(--quality-critical))]" />;
      case 'high':
        return <AlertTriangle className="w-4 h-4 text-[hsl(var(--quality-poor))]" />;
      case 'medium':
        return <AlertCircle className="w-4 h-4 text-[hsl(var(--quality-fair))]" />;
      case 'low':
      default:
        return <Clock className="w-4 h-4 text-[hsl(var(--chart-2))]" />;
    }
  };

  const getAlertColor = (type: Alert['type']) => {
    switch (type) {
      case 'critical':
        return 'text-[hsl(var(--quality-critical))] bg-[hsl(var(--quality-critical))]/10';
      case 'high':
        return 'text-[hsl(var(--quality-poor))] bg-[hsl(var(--quality-poor))]/10';
      case 'medium':
        return 'text-[hsl(var(--quality-fair))] bg-[hsl(var(--quality-fair))]/10';
      case 'low':
      default:
        return 'text-[hsl(var(--chart-2))] bg-[hsl(var(--chart-2))]/10';
    }
  };

  const getCategoryColor = (category: Alert['category']) => {
    switch (category) {
      case 'data_quality':
        return 'bg-[hsl(var(--chart-3))]/10 text-[hsl(var(--chart-3))]';
      case 'connection':
        return 'bg-[hsl(var(--quality-critical))]/10 text-[hsl(var(--quality-critical))]';
      case 'performance':
        return 'bg-[hsl(var(--quality-fair))]/10 text-[hsl(var(--quality-fair))]';
      case 'security':
        return 'bg-muted text-muted-foreground';
      default:
        return 'bg-[hsl(var(--chart-2))]/10 text-[hsl(var(--chart-2))]';
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
  };

  const filteredAlerts = alerts
    .filter(alert => showResolved || !alert.resolved)
    .slice(0, maxAlerts);

  const criticalCount = alerts.filter(a => a.type === 'critical' && !a.resolved).length;
  const highCount = alerts.filter(a => a.type === 'high' && !a.resolved).length;
  const totalActive = alerts.filter(a => !a.resolved).length;

  if (loading) {
    return (
      <div className={cn(
        'bg-card border border-border rounded-lg p-6',
        className
      )}>
        <div className="h-6 bg-muted rounded w-1/3 mb-4 animate-pulse" />
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex items-start gap-3">
              <div className="w-4 h-4 bg-muted rounded animate-pulse mt-1" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-muted rounded w-3/4 animate-pulse" />
                <div className="h-3 bg-muted rounded w-1/2 animate-pulse" />
              </div>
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
            {totalActive} active alerts
          </p>
        </div>
        
        {onViewAll && (
          <button
            onClick={onViewAll}
            className="text-sm text-primary hover:text-primary/80"
          >
            View all
          </button>
        )}
      </div>

      {/* Alert Summary */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="flex items-center gap-2 p-3 bg-[hsl(var(--quality-critical))]/5 rounded-lg">
          <XCircle className="w-4 h-4 text-red-500" />
          <div>
            <p className="text-sm font-medium text-[hsl(var(--quality-critical))]">
              Critical
            </p>
            <p className="text-lg font-semibold text-[hsl(var(--quality-critical))]">
              {criticalCount}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 p-3 bg-[hsl(var(--quality-fair))]/5 rounded-lg">
          <AlertTriangle className="w-4 h-4 text-yellow-500" />
          <div>
            <p className="text-sm font-medium text-[hsl(var(--quality-fair))]">
              High Priority
            </p>
            <p className="text-lg font-semibold text-[hsl(var(--quality-fair))]">
              {highCount}
            </p>
          </div>
        </div>
      </div>

      {/* Alerts List */}
      <div className="space-y-3">
        {filteredAlerts.length > 0 ? (
          filteredAlerts.map((alert) => (
            <div
              key={alert.id}
              className={cn(
                'flex items-start gap-3 p-3 border rounded-lg transition-colors',
                alert.resolved 
                  ? 'border-border bg-gray-50 dark:bg-gray-700/50' 
                  : 'border-border hover:bg-accent/50'
              )}
            >
              <div className="flex-shrink-0 mt-0.5">
                {alert.resolved ? (
                  <Check className="w-4 h-4 text-green-500" />
                ) : (
                  getAlertIcon(alert.type)
                )}
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <h4 className={cn(
                      'text-sm font-medium truncate',
                      alert.resolved 
                        ? 'text-muted-foreground line-through' 
                        : 'text-card-foreground'
                    )}>
                      {alert.title}
                    </h4>
                    <p className={cn(
                      'text-sm mt-1',
                      alert.resolved 
                        ? 'text-gray-400 dark:text-gray-500' 
                        : 'text-muted-foreground'
                    )}>
                      {alert.message}
                    </p>
                    
                    <div className="flex items-center gap-3 mt-2">
                      <span className={cn(
                        'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium',
                        getCategoryColor(alert.category)
                      )}>
                        {alert.category.replace('_', ' ')}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {alert.source}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {formatTimestamp(alert.timestamp)}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {!alert.resolved && (
                      <span className={cn(
                        'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize',
                        getAlertColor(alert.type)
                      )}>
                        {alert.type}
                      </span>
                    )}
                    
                    {onResolve && !alert.resolved && (
                      <button
                        onClick={() => onResolve(alert.id)}
                        className="text-xs text-primary hover:text-primary/80"
                      >
                        Resolve
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-8">
            <Check className="w-12 h-12 text-green-300 mx-auto mb-3" />
            <p className="text-muted-foreground">
              {showResolved ? 'No alerts to display' : 'No active alerts'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}