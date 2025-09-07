'use client';

import { 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Info, 
  AlertCircle,
  Clock,
  User,
  Database
} from 'lucide-react';
import { ActivityItem as ActivityItemType } from '@/services/mock';
import { cn } from '@/lib/utils';

export interface ActivityItemProps {
  activity: ActivityItemType;
  className?: string;
  variant?: 'default' | 'compact' | 'detailed';
  showAvatar?: boolean;
  showSource?: boolean;
  showTime?: boolean;
}

export function ActivityItem({
  activity,
  className,
  variant = 'default',
  showAvatar = true,
  showSource = true,
  showTime = true
}: ActivityItemProps) {
  const getTypeIcon = () => {
    const iconClass = variant === 'compact' ? 'w-3 h-3' : 'w-4 h-4';
    
    switch (activity.type) {
      case 'success':
        return <CheckCircle className={cn(iconClass, 'text-[hsl(var(--quality-excellent))]')} />;
      case 'warning':
        return <AlertTriangle className={cn(iconClass, 'text-[hsl(var(--quality-fair))]')} />;
      case 'error':
        return <XCircle className={cn(iconClass, 'text-[hsl(var(--quality-critical))]')} />;
      case 'alert':
        return <AlertCircle className={cn(iconClass, 'text-[hsl(var(--quality-critical))]')} />;
      case 'info':
      default:
        return <Info className={cn(iconClass, 'text-[hsl(var(--chart-2))]')} />;
    }
  };

  const getSeverityDot = () => {
    const dotClass = 'w-2 h-2 rounded-full flex-shrink-0';
    
    switch (activity.severity) {
      case 'critical':
        return <div className={cn(dotClass, 'bg-[hsl(var(--quality-critical))] animate-pulse')} />;
      case 'high':
        return <div className={cn(dotClass, 'bg-[hsl(var(--quality-poor))]')} />;
      case 'medium':
        return <div className={cn(dotClass, 'bg-[hsl(var(--quality-fair))]')} />;
      case 'low':
      default:
        return <div className={cn(dotClass, 'bg-[hsl(var(--quality-excellent))]')} />;
    }
  };

  const getSeverityBadge = () => {
    const badgeClasses = {
      critical: 'bg-[hsl(var(--quality-critical))]/10 text-[hsl(var(--quality-critical))]',
      high: 'bg-[hsl(var(--quality-poor))]/10 text-[hsl(var(--quality-poor))]',
      medium: 'bg-[hsl(var(--quality-fair))]/10 text-[hsl(var(--quality-fair))]',
      low: 'bg-[hsl(var(--quality-excellent))]/10 text-[hsl(var(--quality-excellent))]'
    };

    return (
      <span className={cn(
        'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium',
        badgeClasses[activity.severity]
      )}>
        {activity.severity}
      </span>
    );
  };

  const getAvatarInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  if (variant === 'compact') {
    return (
      <div className={cn(
        'flex items-center gap-2 py-2 px-3 hover:bg-accent/50 rounded transition-colors',
        className
      )}>
        <div className="flex items-center gap-2 flex-1 min-w-0">
          {getSeverityDot()}
          <span className="text-sm text-card-foreground truncate">
            {activity.message}
          </span>
        </div>
        {showTime && (
          <span className="text-xs text-muted-foreground flex-shrink-0">
            {activity.time}
          </span>
        )}
      </div>
    );
  }

  if (variant === 'detailed') {
    return (
      <div className={cn(
        'bg-card border border-border rounded-lg p-4 hover:shadow-md transition-shadow',
        className
      )}>
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 mt-0.5">
            {getTypeIcon()}
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-medium text-card-foreground">
                  {activity.title}
                </h4>
                <p className="mt-1 text-sm text-muted-foreground">
                  {activity.message}
                </p>
              </div>
              {getSeverityBadge()}
            </div>
            
            <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
              {showTime && (
                <div className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {activity.time}
                </div>
              )}
              {showSource && activity.source && (
                <div className="flex items-center gap-1">
                  <Database className="w-3 h-3" />
                  {activity.source}
                </div>
              )}
              {showAvatar && activity.userName && (
                <div className="flex items-center gap-1">
                  <User className="w-3 h-3" />
                  {activity.userName}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Default variant
  return (
    <div className={cn(
      'flex items-start gap-3 py-3 hover:bg-accent/50 rounded transition-colors',
      className
    )}>
      <div className="flex-shrink-0 mt-1">
        {getSeverityDot()}
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <p className="text-sm text-card-foreground">
              {activity.message}
            </p>
            <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
              {showTime && (
                <span>{activity.time}</span>
              )}
              {showSource && activity.source && (
                <span>{activity.source}</span>
              )}
              {showAvatar && activity.userName && (
                <span>by {activity.userName}</span>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-2 flex-shrink-0">
            {getTypeIcon()}
            {getSeverityBadge()}
          </div>
        </div>
      </div>
    </div>
  );
}

// Timeline variant for activity items
export interface ActivityTimelineItemProps extends ActivityItemProps {
  isLast?: boolean;
}

export function ActivityTimelineItem({
  activity,
  isLast = false,
  className,
  ...props
}: ActivityTimelineItemProps) {
  return (
    <div className={cn('relative', className)}>
      {/* Timeline line */}
      {!isLast && (
        <div className="absolute left-4 top-8 bottom-0 w-px bg-gray-200 dark:bg-gray-700" />
      )}
      
      {/* Timeline dot */}
      <div className="absolute left-3 top-4 w-2 h-2 rounded-full bg-card border-2 border-gray-300 dark:border-gray-600" />
      
      {/* Content */}
      <div className="pl-8">
        <ActivityItem
          activity={activity}
          variant="detailed"
          {...props}
        />
      </div>
    </div>
  );
}

// Group component for related activities
export interface ActivityGroupProps {
  title: string;
  activities: ActivityItemType[];
  className?: string;
  variant?: ActivityItemProps['variant'];
  maxItems?: number;
}

export function ActivityGroup({
  title,
  activities,
  className,
  variant = 'default',
  maxItems = 5
}: ActivityGroupProps) {
  const displayActivities = activities.slice(0, maxItems);
  const hasMore = activities.length > maxItems;

  return (
    <div className={cn('space-y-1', className)}>
      <h4 className="text-sm font-medium text-card-foreground mb-3">
        {title}
      </h4>
      
      <div className="space-y-1">
        {displayActivities.map((activity) => (
          <ActivityItem
            key={activity.id}
            activity={activity}
            variant={variant}
          />
        ))}
      </div>
      
      {hasMore && (
        <button className="text-sm text-primary hover:text-primary/80 pl-5">
          Show {activities.length - maxItems} more items
        </button>
      )}
    </div>
  );
}