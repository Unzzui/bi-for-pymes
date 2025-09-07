'use client';

import { useState } from 'react';
import { X, Bell, AlertTriangle, CheckCircle, Info, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface Notification {
  id: string;
  type: 'info' | 'success' | 'warning' | 'error';
  title: string;
  message: string;
  timestamp: string;
  read?: boolean;
  actionable?: boolean;
  actionLabel?: string;
  actionUrl?: string;
  dismissible?: boolean;
}

export interface NotificationCardProps {
  notification: Notification;
  onDismiss?: (id: string) => void;
  onAction?: (id: string) => void;
  onMarkRead?: (id: string) => void;
  className?: string;
  variant?: 'default' | 'compact' | 'toast';
}

export function NotificationCard({
  notification,
  onDismiss,
  onAction,
  onMarkRead,
  className,
  variant = 'default'
}: NotificationCardProps) {
  const [isVisible, setIsVisible] = useState(true);

  const handleDismiss = () => {
    setIsVisible(false);
    setTimeout(() => {
      onDismiss?.(notification.id);
    }, 150); // Allow fade out animation
  };

  const handleAction = () => {
    onAction?.(notification.id);
    if (notification.actionUrl) {
      window.open(notification.actionUrl, '_blank');
    }
  };

  const handleMarkRead = () => {
    onMarkRead?.(notification.id);
  };

  const getTypeIcon = () => {
    const iconClass = variant === 'compact' ? 'w-4 h-4' : 'w-5 h-5';
    
    switch (notification.type) {
      case 'success':
        return <CheckCircle className={cn(iconClass, 'text-[hsl(var(--quality-excellent))]')} />;
      case 'warning':
        return <AlertTriangle className={cn(iconClass, 'text-[hsl(var(--quality-fair))]')} />;
      case 'error':
        return <AlertTriangle className={cn(iconClass, 'text-[hsl(var(--quality-critical))]')} />;
      case 'info':
      default:
        return <Info className={cn(iconClass, 'text-[hsl(var(--chart-2))]')} />;
    }
  };

  const getTypeColors = () => {
    switch (notification.type) {
      case 'success':
        return {
          border: 'border-[hsl(var(--quality-excellent))]/20',
          bg: 'bg-[hsl(var(--quality-excellent))]/5',
          accent: 'bg-[hsl(var(--quality-excellent))]'
        };
      case 'warning':
        return {
          border: 'border-[hsl(var(--quality-fair))]/20',
          bg: 'bg-[hsl(var(--quality-fair))]/5',
          accent: 'bg-[hsl(var(--quality-fair))]'
        };
      case 'error':
        return {
          border: 'border-[hsl(var(--quality-critical))]/20',
          bg: 'bg-[hsl(var(--quality-critical))]/5',
          accent: 'bg-[hsl(var(--quality-critical))]'
        };
      case 'info':
      default:
        return {
          border: 'border-[hsl(var(--chart-2))]/20',
          bg: 'bg-[hsl(var(--chart-2))]/5',
          accent: 'bg-[hsl(var(--chart-2))]'
        };
    }
  };

  const colors = getTypeColors();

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

  if (!isVisible) return null;

  // Toast variant
  if (variant === 'toast') {
    return (
      <div className={cn(
        'fixed top-4 right-4 z-50 max-w-sm w-full bg-card border rounded-lg shadow-lg transform transition-all duration-200',
        colors.border,
        isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0',
        className
      )}>
        <div className="p-4">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 mt-0.5">
              {getTypeIcon()}
            </div>
            
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-medium text-card-foreground">
                {notification.title}
              </h4>
              <p className="mt-1 text-sm text-muted-foreground">
                {notification.message}
              </p>
              
              {notification.actionable && (
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={handleAction}
                    className="text-xs font-medium text-primary hover:text-primary/80"
                  >
                    {notification.actionLabel || 'View Details'}
                  </button>
                </div>
              )}
            </div>
            
            {notification.dismissible !== false && (
              <button
                onClick={handleDismiss}
                className="flex-shrink-0 text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Compact variant
  if (variant === 'compact') {
    return (
      <div className={cn(
        'flex items-center gap-3 p-3 border-l-4 bg-card transition-opacity duration-200',
        colors.border.replace('border-', 'border-l-'),
        !notification.read && 'bg-opacity-50',
        isVisible ? 'opacity-100' : 'opacity-0',
        className
      )}>
        <div className="flex-shrink-0">
          {getTypeIcon()}
        </div>
        
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-card-foreground truncate">
            {notification.title}
          </p>
          <p className="text-xs text-muted-foreground">
            {formatTimestamp(notification.timestamp)}
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          {!notification.read && (
            <button
              onClick={handleMarkRead}
              className="w-2 h-2 bg-blue-500 rounded-full hover:bg-blue-600 transition-colors"
              title="Mark as read"
            />
          )}
          
          {notification.dismissible !== false && (
            <button
              onClick={handleDismiss}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>
    );
  }

  // Default variant
  return (
    <div className={cn(
      'relative bg-card border rounded-lg transition-all duration-200',
      colors.border,
      colors.bg,
      !notification.read && 'ring-2 ring-blue-500/20',
      isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-95',
      className
    )}>
      {/* Accent bar */}
      <div className={cn('absolute left-0 top-0 bottom-0 w-1 rounded-l-lg', colors.accent)} />
      
      <div className="p-4 pl-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <div className="flex-shrink-0 mt-0.5">
              {getTypeIcon()}
            </div>
            
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-medium text-card-foreground">
                {notification.title}
              </h4>
              <p className="mt-1 text-sm text-muted-foreground">
                {notification.message}
              </p>
              
              <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="w-3 h-3" />
                <span>{formatTimestamp(notification.timestamp)}</span>
                {!notification.read && (
                  <span className="inline-flex items-center gap-1">
                    <Bell className="w-3 h-3" />
                    New
                  </span>
                )}
              </div>
              
              {notification.actionable && (
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={handleAction}
                    className="text-sm font-medium text-primary hover:text-primary/80"
                  >
                    {notification.actionLabel || 'View Details'}
                  </button>
                  {!notification.read && (
                    <button
                      onClick={handleMarkRead}
                      className="text-sm font-medium text-gray-600 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                    >
                      Mark as read
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
          
          {notification.dismissible !== false && (
            <button
              onClick={handleDismiss}
              className="flex-shrink-0 text-muted-foreground hover:text-foreground"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// Notification list container
export interface NotificationListProps {
  notifications: Notification[];
  onDismiss?: (id: string) => void;
  onAction?: (id: string) => void;
  onMarkRead?: (id: string) => void;
  onMarkAllRead?: () => void;
  className?: string;
  variant?: NotificationCardProps['variant'];
  maxHeight?: number;
  title?: string;
}

export function NotificationList({
  notifications,
  onDismiss,
  onAction,
  onMarkRead,
  onMarkAllRead,
  className,
  variant = 'default',
  maxHeight = 400,
  title = 'Notifications'
}: NotificationListProps) {
  const unreadCount = notifications.filter(n => !n.read).length;

  if (notifications.length === 0) {
    return (
      <div className={cn(
        "bg-card border border-border rounded-lg p-6 text-center",
        className
      )}>
        <Bell className="w-8 h-8 text-gray-400 mx-auto mb-2" />
        <p className="text-muted-foreground">No notifications</p>
      </div>
    );
  }

  return (
    <div className={cn(
      "bg-card border border-border rounded-lg",
      className
    )}>
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <h3 className="font-medium text-card-foreground">{title}</h3>
          {unreadCount > 0 && (
            <span className="inline-flex items-center justify-center w-5 h-5 text-xs font-medium text-white bg-blue-500 rounded-full">
              {unreadCount}
            </span>
          )}
        </div>
        
        {unreadCount > 0 && onMarkAllRead && (
          <button
            onClick={onMarkAllRead}
            className="text-sm text-primary hover:text-primary/80"
          >
            Mark all read
          </button>
        )}
      </div>
      
      <div 
        className="overflow-y-auto"
        style={{ maxHeight }}
      >
        <div className={cn(
          "divide-y divide-gray-200 dark:divide-gray-700",
          variant === 'default' ? 'space-y-1 p-1' : ''
        )}>
          {notifications.map((notification) => (
            <NotificationCard
              key={notification.id}
              notification={notification}
              onDismiss={onDismiss}
              onAction={onAction}
              onMarkRead={onMarkRead}
              variant={variant}
              className={variant === 'compact' ? 'border-0 rounded-none' : ''}
            />
          ))}
        </div>
      </div>
    </div>
  );
}