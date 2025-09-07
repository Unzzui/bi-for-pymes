'use client';

import { Suspense } from 'react';
import { Header } from '@/components/layout/header';
import { Footer } from '@/components/layout/footer';
import { Breadcrumbs } from '@/components/navigation/breadcrumbs';
import { SidebarInset, useSidebar } from '@/components/ui/sidebar';

interface DynamicLayoutContentProps {
  children: React.ReactNode;
}

export function DynamicLayoutContent({ children }: DynamicLayoutContentProps) {
  const { state } = useSidebar();
  const isSidebarExpanded = state === 'expanded';
  
  return (
    <SidebarInset className={`relative z-10 w-full transition-all duration-300 ${
      isSidebarExpanded ? 'ml-64' : 'ml-0'
    }`}>
      {/* Header */}
      <Header />
      
      {/* Breadcrumbs */}
      <div className="bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b relative z-20">
        <div className="px-4 sm:px-6 lg:px-8 py-3">
          <Breadcrumbs />
        </div>
      </div>
      
      {/* Page Content */}
      <main className="flex-1 min-h-0 relative z-10">
        <div className="@container/main flex flex-1 flex-col w-full">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6 px-4 sm:px-6 lg:px-8 w-full max-w-none">
            <Suspense fallback={
              <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            }>
              {children}
            </Suspense>
          </div>
        </div>
      </main>
      
      {/* Footer */}
      <Footer />
    </SidebarInset>
  );
}