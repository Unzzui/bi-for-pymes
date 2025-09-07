'use client';

import { useState } from 'react';
import { Calendar, Filter, Download, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DateRange {
  from: Date;
  to: Date;
}

interface DashboardHeaderProps {
  title: string;
  description?: string;
  showDatePicker?: boolean;
  showFilters?: boolean;
  showRefresh?: boolean;
  showExport?: boolean;
  onDateChange?: (range: DateRange) => void;
  onRefresh?: () => void;
  onExport?: () => void;
  children?: React.ReactNode;
  className?: string;
}

export function DashboardHeader({
  title,
  description,
  showDatePicker = true,
  showFilters = true,
  showRefresh = true,
  showExport = true,
  onDateChange,
  onRefresh,
  onExport,
  children,
  className,
}: DashboardHeaderProps) {
  const [dateRange, setDateRange] = useState<DateRange>({
    from: new Date(new Date().setDate(new Date().getDate() - 30)),
    to: new Date(),
  });
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    if (onRefresh) {
      setIsRefreshing(true);
      try {
        await onRefresh();
      } finally {
        setIsRefreshing(false);
      }
    }
  };

  const formatDateRange = (range: DateRange) => {
    return `${range.from.toLocaleDateString()} - ${range.to.toLocaleDateString()}`;
  };

  return (
    <div className={cn('space-y-4', className)}>
      {/* Title and Description */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">
          {title}
        </h1>
        {description && (
          <p className="mt-2 text-sm text-muted-foreground">
            {description}
          </p>
        )}
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0">
        <div className="flex flex-wrap items-center gap-3">
          {/* Date Range Picker */}
          {showDatePicker && (
            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <button
                className="text-sm text-foreground hover:text-foreground bg-card border border-border px-3 py-1.5 rounded-md hover:bg-accent hover:text-accent-foreground transition-colors"
              >
                {formatDateRange(dateRange)}
              </button>
            </div>
          )}

          {/* Filters */}
          {showFilters && (
            <button
              className="flex items-center space-x-2 text-sm text-foreground hover:text-foreground bg-card border border-border px-3 py-1.5 rounded-md hover:bg-accent hover:text-accent-foreground transition-colors"
            >
              <Filter className="h-4 w-4" />
              <span>Filtros</span>
            </button>
          )}

          {/* Custom children */}
          {children}
        </div>

        <div className="flex items-center space-x-2">
          {/* Refresh */}
          {showRefresh && (
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="flex items-center space-x-2 text-sm text-foreground hover:text-foreground bg-card border border-border px-3 py-1.5 rounded-md hover:bg-accent hover:text-accent-foreground transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RefreshCw className={cn('h-4 w-4', isRefreshing && 'animate-spin')} />
              <span>Actualizar</span>
            </button>
          )}

          {/* Export */}
          {showExport && (
            <button
              onClick={onExport}
              className="flex items-center space-x-2 text-sm text-primary-foreground bg-primary hover:bg-primary/90 px-3 py-1.5 rounded-md transition-colors"
            >
              <Download className="h-4 w-4" />
              <span>Exportar</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

interface QuickFilterProps {
  label: string;
  value: string;
  isActive?: boolean;
  onClick?: () => void;
}

export function QuickFilter({ label, value, isActive, onClick }: QuickFilterProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'px-3 py-1.5 text-xs font-medium rounded-full border transition-colors',
        isActive
          ? 'bg-primary text-white border-primary'
          : 'bg-card text-card-foreground border-border hover:bg-accent hover:text-accent-foreground'
      )}
    >
      {label}
    </button>
  );
}

interface DashboardFiltersProps {
  children: React.ReactNode;
  className?: string;
}

export function DashboardFilters({ children, className }: DashboardFiltersProps) {
  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      {children}
    </div>
  );
}