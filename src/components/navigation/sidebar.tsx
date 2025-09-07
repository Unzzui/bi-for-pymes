'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useOrganization } from '@/components/providers/organization-provider';
import {
  ChevronLeft,
  ChevronRight,
  LayoutDashboard,
  Database,
  FileText,
  ShieldCheck,
  Settings,
  Users,
  BarChart3,
  Activity,
  AlertTriangle,
} from 'lucide-react';

interface NavigationItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
  adminOnly?: boolean;
}

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const { organization, user } = useOrganization();

  const navigation: NavigationItem[] = [
    {
      name: 'Panel',
      href: `/org/${organization.slug}`,
      icon: LayoutDashboard,
    },
    {
      name: 'Fuentes de Datos',
      href: `/org/${organization.slug}/data-sources`,
      icon: Database,
      badge: '12',
    },
    {
      name: 'Reportes',
      href: `/org/${organization.slug}/reports`,
      icon: FileText,
      badge: 'Nuevo',
    },
    {
      name: 'Calidad de Datos',
      href: `/org/${organization.slug}/quality`,
      icon: ShieldCheck,
    },
    {
      name: 'Analíticas',
      href: `/org/${organization.slug}/analytics`,
      icon: BarChart3,
    },
    {
      name: 'Monitoreo',
      href: `/org/${organization.slug}/monitoring`,
      icon: Activity,
    },
    {
      name: 'Alertas',
      href: `/org/${organization.slug}/alerts`,
      icon: AlertTriangle,
      badge: '3',
    },
    {
      name: 'Equipo',
      href: `/org/${organization.slug}/team`,
      icon: Users,
      adminOnly: true,
    },
    {
      name: 'Configuración',
      href: `/org/${organization.slug}/settings`,
      icon: Settings,
    },
  ];

  // Filter navigation items based on user role
  const filteredNavigation = navigation.filter(item => 
    !item.adminOnly || (item.adminOnly && user.role === 'admin')
  );

  return (
    <div
      className={cn(
        'fixed inset-y-0 left-0 z-40 bg-background border-r border-border transition-all duration-300 lg:z-20',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      <div className="flex h-full flex-col">
        {/* Header */}
        <div className="flex h-16 items-center justify-between px-4 border-b border-border">
          {!collapsed && (
            <div className="flex items-center space-x-3">
              <div className="h-8 w-8 bg-primary rounded-lg flex items-center justify-center">
                <BarChart3 className="h-5 w-5 text-white" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-foreground">
                  {organization.name}
                </h2>
                <p className="text-xs text-muted-foreground">
                  Data Quality BI
                </p>
              </div>
            </div>
          )}
          
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex p-1.5 rounded-md hover:bg-muted transition-colors"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronLeft className="h-4 w-4 text-muted-foreground" />
            )}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-4">
          <ul className="space-y-1">
            {filteredNavigation.map((item) => {
              const isActive = pathname === item.href || 
                (pathname.startsWith(item.href) && item.href !== `/org/${organization.slug}`);
              
              return (
                <li key={item.name}>
                  <Link
                    href={item.href}
                    className={cn(
                      'group flex items-center justify-between px-3 py-2 text-sm font-medium rounded-md transition-colors',
                      isActive
                        ? 'bg-primary/10 text-primary dark:bg-primary/20'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    )}
                  >
                    <div className="flex items-center">
                      <item.icon
                        className={cn(
                          'h-5 w-5 shrink-0',
                          collapsed ? 'mx-auto' : 'mr-3',
                          isActive ? 'text-primary' : 'text-muted-foreground/60 group-hover:text-muted-foreground'
                        )}
                      />
                      {!collapsed && (
                        <span className="truncate">{item.name}</span>
                      )}
                    </div>
                    
                    {!collapsed && item.badge && (
                      <span
                        className={cn(
                          'ml-auto inline-block px-2 py-0.5 text-xs font-medium rounded-full',
                          item.badge === 'New'
                            ? 'bg-quality-excellent/10 text-quality-excellent'
                            : isNaN(Number(item.badge))
                            ? 'bg-secondary/10 text-secondary'
                            : 'bg-destructive/10 text-destructive'
                        )}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* User Profile */}
        {!collapsed && (
          <div className="border-t border-border p-4">
            <div className="flex items-center space-x-3">
              <div className="h-8 w-8 bg-muted rounded-full flex items-center justify-center">
                <span className="text-sm font-medium text-muted-foreground">
                  {user.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {user.name}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {user.email}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}