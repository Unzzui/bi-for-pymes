'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronRight, Home } from 'lucide-react';
import { useOrganization } from '@/components/providers/organization-provider';

interface BreadcrumbItem {
  label: string;
  href: string;
  isCurrentPage?: boolean;
}

const routeLabels: Record<string, string> = {
  '': 'Dashboard',
  'data-sources': 'Data Sources',
  'reports': 'Reports',
  'quality': 'Data Quality',
  'analytics': 'Analytics',
  'monitoring': 'Monitoring',
  'alerts': 'Alerts',
  'team': 'Team',
  'settings': 'Settings',
  'new': 'New',
  'edit': 'Edit',
};

export function Breadcrumbs() {
  const pathname = usePathname();
  const { organization } = useOrganization();

  // Generate breadcrumb items from the current path
  const generateBreadcrumbs = (): BreadcrumbItem[] => {
    const paths = pathname.split('/').filter(Boolean);
    const breadcrumbs: BreadcrumbItem[] = [];

    // Remove 'org' and organization slug from paths for processing
    if (paths[0] === 'org' && paths[1] === organization.slug) {
      const remainingPaths = paths.slice(2);
      
      // Add home/dashboard as first breadcrumb
      breadcrumbs.push({
        label: 'Dashboard',
        href: `/org/${organization.slug}`,
        isCurrentPage: remainingPaths.length === 0
      });

      // Add subsequent breadcrumbs
      for (let i = 0; i < remainingPaths.length; i++) {
        const path = remainingPaths[i];
        const href = `/org/${organization.slug}/${remainingPaths.slice(0, i + 1).join('/')}`;
        const label = routeLabels[path] || formatPathSegment(path);
        
        breadcrumbs.push({
          label,
          href,
          isCurrentPage: i === remainingPaths.length - 1
        });
      }
    }

    return breadcrumbs;
  };

  // Format path segments that aren't in routeLabels
  const formatPathSegment = (segment: string): string => {
    return segment
      .split('-')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  };

  const breadcrumbs = generateBreadcrumbs();

  // Don't show breadcrumbs if there's only the dashboard
  if (breadcrumbs.length <= 1) {
    return null;
  }

  return (
    <nav className="flex py-3" aria-label="Breadcrumb">
      <ol className="flex items-center space-x-2 text-sm">
        <li>
          <Link
            href={`/org/${organization.slug}`}
            className="flex items-center text-muted-foreground hover:text-foreground transition-colors"
          >
            <Home className="h-4 w-4" />
            <span className="sr-only">Home</span>
          </Link>
        </li>

        {breadcrumbs.slice(1).map((breadcrumb, index) => (
          <li key={breadcrumb.href} className="flex items-center">
            <ChevronRight className="h-4 w-4 text-muted-foreground/60 mx-2" />
            
            {breadcrumb.isCurrentPage ? (
              <span className="font-medium text-foreground">
                {breadcrumb.label}
              </span>
            ) : (
              <Link
                href={breadcrumb.href}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                {breadcrumb.label}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}