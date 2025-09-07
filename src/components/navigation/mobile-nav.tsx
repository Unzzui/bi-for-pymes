'use client';

import { Fragment, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Dialog, Transition } from '@headlessui/react';
import { cn } from '@/lib/utils';
import { useOrganization } from '@/components/providers/organization-provider';
import {
  Menu,
  X,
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

export function MobileNav() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const { organization, user } = useOrganization();

  const navigation: NavigationItem[] = [
    {
      name: 'Dashboard',
      href: `/org/${organization.slug}`,
      icon: LayoutDashboard,
    },
    {
      name: 'Data Sources',
      href: `/org/${organization.slug}/data-sources`,
      icon: Database,
      badge: '12',
    },
    {
      name: 'Reports',
      href: `/org/${organization.slug}/reports`,
      icon: FileText,
      badge: 'New',
    },
    {
      name: 'Data Quality',
      href: `/org/${organization.slug}/quality`,
      icon: ShieldCheck,
    },
    {
      name: 'Analytics',
      href: `/org/${organization.slug}/analytics`,
      icon: BarChart3,
    },
    {
      name: 'Monitoring',
      href: `/org/${organization.slug}/monitoring`,
      icon: Activity,
    },
    {
      name: 'Alerts',
      href: `/org/${organization.slug}/alerts`,
      icon: AlertTriangle,
      badge: '3',
    },
    {
      name: 'Team',
      href: `/org/${organization.slug}/team`,
      icon: Users,
      adminOnly: true,
    },
    {
      name: 'Settings',
      href: `/org/${organization.slug}/settings`,
      icon: Settings,
    },
  ];

  // Filter navigation items based on user role
  const filteredNavigation = navigation.filter(item => 
    !item.adminOnly || (item.adminOnly && user.role === 'admin')
  );

  const closeSidebar = () => setIsOpen(false);

  return (
    <>
      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-0 left-0 z-50 p-4">
        <button
          onClick={() => setIsOpen(true)}
          className="bg-background p-2 rounded-md shadow-lg border border-border"
        >
          <Menu className="h-6 w-6 text-foreground" />
          <span className="sr-only">Open sidebar</span>
        </button>
      </div>

      {/* Mobile sidebar */}
      <Transition.Root show={isOpen} as={Fragment}>
        <Dialog as="div" className="relative z-50 lg:hidden" onClose={setIsOpen}>
          <Transition.Child
            as={Fragment}
            enter="transition-opacity ease-linear duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="transition-opacity ease-linear duration-300"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-background/80 backdrop-blur-sm" />
          </Transition.Child>

          <div className="fixed inset-0 flex">
            <Transition.Child
              as={Fragment}
              enter="transition ease-in-out duration-300 transform"
              enterFrom="-translate-x-full"
              enterTo="translate-x-0"
              leave="transition ease-in-out duration-300 transform"
              leaveFrom="translate-x-0"
              leaveTo="-translate-x-full"
            >
              <Dialog.Panel className="relative mr-16 flex w-full max-w-xs flex-1">
                <Transition.Child
                  as={Fragment}
                  enter="ease-in-out duration-300"
                  enterFrom="opacity-0"
                  enterTo="opacity-100"
                  leave="ease-in-out duration-300"
                  leaveFrom="opacity-100"
                  leaveTo="opacity-0"
                >
                  <div className="absolute left-full top-0 flex w-16 justify-center pt-5">
                    <button
                      type="button"
                      className="-m-2.5 p-2.5"
                      onClick={closeSidebar}
                    >
                      <span className="sr-only">Close sidebar</span>
                      <X className="h-6 w-6 text-white" aria-hidden="true" />
                    </button>
                  </div>
                </Transition.Child>

                <div className="flex grow flex-col gap-y-5 overflow-y-auto bg-background px-6 pb-4">
                  {/* Logo and org info */}
                  <div className="flex h-16 shrink-0 items-center border-b border-border">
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
                  </div>

                  {/* Navigation */}
                  <nav className="flex flex-1 flex-col">
                    <ul className="flex flex-1 flex-col gap-y-7">
                      <li>
                        <ul className="-mx-2 space-y-1">
                          {filteredNavigation.map((item) => {
                            const isActive = pathname === item.href || 
                              (pathname.startsWith(item.href) && item.href !== `/org/${organization.slug}`);
                            
                            return (
                              <li key={item.name}>
                                <Link
                                  href={item.href}
                                  onClick={closeSidebar}
                                  className={cn(
                                    'group flex items-center justify-between gap-x-3 rounded-md px-2 py-2 text-sm font-medium leading-6',
                                    isActive
                                      ? 'bg-primary/10 text-primary dark:bg-primary/20'
                                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                                  )}
                                >
                                  <div className="flex items-center gap-x-3">
                                    <item.icon
                                      className={cn(
                                        'h-5 w-5 shrink-0',
                                        isActive ? 'text-primary' : 'text-muted-foreground/60 group-hover:text-muted-foreground'
                                      )}
                                      aria-hidden="true"
                                    />
                                    <span className="truncate">{item.name}</span>
                                  </div>
                                  
                                  {item.badge && (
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
                      </li>
                    </ul>

                    {/* User Profile */}
                    <div className="border-t border-border pt-4">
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
                  </nav>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition.Root>
    </>
  );
}