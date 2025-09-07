'use client';

import Link from 'next/link';
import { Plus, Upload, FileText, Database, Settings, Users } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useOrganization } from '@/components/providers/organization-provider';

interface QuickAction {
  name: string;
  description: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  primary?: boolean;
  adminOnly?: boolean;
}

export function QuickActions() {
  const { organization, user } = useOrganization();

  const actions: QuickAction[] = [
    {
      name: 'Add Data Source',
      description: 'Connect a new data source to monitor',
      href: `/org/${organization.slug}/data-sources/new`,
      icon: Database,
      primary: true,
    },
    {
      name: 'Create Report',
      description: 'Generate a new data quality report',
      href: `/org/${organization.slug}/reports/new`,
      icon: FileText,
    },
    {
      name: 'Upload Data',
      description: 'Upload CSV or Excel files for analysis',
      href: `/org/${organization.slug}/data-sources/upload`,
      icon: Upload,
    },
    {
      name: 'Invite Team Member',
      description: 'Add someone to your organization',
      href: `/org/${organization.slug}/team/invite`,
      icon: Users,
      adminOnly: true,
    },
    {
      name: 'Configure Settings',
      description: 'Adjust organization preferences',
      href: `/org/${organization.slug}/settings`,
      icon: Settings,
      adminOnly: true,
    },
  ];

  // Filter actions based on user permissions
  const filteredActions = actions.filter(action => 
    !action.adminOnly || (action.adminOnly && user.role === 'admin')
  );

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-card-foreground">
          Quick Actions
        </h3>
        <Plus className="h-5 w-5 text-muted-foreground" />
      </div>

      <div className="space-y-3">
        {filteredActions.map((action) => (
          <Link
            key={action.name}
            href={action.href}
            className={cn(
              'block p-4 rounded-lg border transition-all duration-200 group',
              action.primary
                ? 'border-primary bg-primary/5 hover:bg-primary/10 dark:bg-primary/10 dark:hover:bg-primary/20'
                : 'border-border hover:border-border/80 hover:bg-accent'
            )}
          >
            <div className="flex items-start space-x-3">
              <div
                className={cn(
                  'flex-shrink-0 p-2 rounded-md',
                  action.primary
                    ? 'bg-primary text-white'
                    : 'bg-muted text-muted-foreground group-hover:bg-muted/80'
                )}
              >
                <action.icon className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <p
                  className={cn(
                    'text-sm font-medium',
                    action.primary
                      ? 'text-primary'
                      : 'text-card-foreground'
                  )}
                >
                  {action.name}
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  {action.description}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

interface CustomQuickActionProps {
  name: string;
  description: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  primary?: boolean;
  onClick?: () => void;
  className?: string;
}

export function CustomQuickAction({
  name,
  description,
  href,
  icon: Icon,
  primary = false,
  onClick,
  className,
}: CustomQuickActionProps) {
  const content = (
    <div className="flex items-start space-x-3">
      <div
        className={cn(
          'flex-shrink-0 p-2 rounded-md',
          primary
            ? 'bg-primary text-white'
            : 'bg-muted text-muted-foreground group-hover:bg-muted/80'
        )}
      >
        <Icon className="h-5 w-5" />
      </div>
      <div className="flex-1 min-w-0">
        <p
          className={cn(
            'text-sm font-medium',
            primary
              ? 'text-primary'
              : 'text-card-foreground'
          )}
        >
          {name}
        </p>
        <p className="text-sm text-muted-foreground mt-1">
          {description}
        </p>
      </div>
    </div>
  );

  const baseClasses = cn(
    'block p-4 rounded-lg border transition-all duration-200 group',
    primary
      ? 'border-primary bg-primary/5 hover:bg-primary/10 dark:bg-primary/10 dark:hover:bg-primary/20'
      : 'border-border hover:border-border/80 hover:bg-accent',
    className
  );

  if (onClick) {
    return (
      <button onClick={onClick} className={baseClasses}>
        {content}
      </button>
    );
  }

  return (
    <Link href={href} className={baseClasses}>
      {content}
    </Link>
  );
}