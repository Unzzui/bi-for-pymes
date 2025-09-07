'use client';

import Link from 'next/link';
import { useOrganization } from '@/components/providers/organization-provider';

export function Footer() {
  const { organization } = useOrganization();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-background border-t border-border">
      <div className="mx-auto max-w-7xl px-6 py-4 md:flex md:items-center md:justify-between lg:px-8">
        <div className="flex justify-center space-x-6 md:order-2">
          <Link
            href={`/org/${organization.slug}/help`}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Help
          </Link>
          <Link
            href={`/org/${organization.slug}/settings/privacy`}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Privacy
          </Link>
          <Link
            href={`/org/${organization.slug}/settings/terms`}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Terms
          </Link>
          <Link
            href="/api/status"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Status
          </Link>
        </div>
        <div className="mt-4 md:order-1 md:mt-0">
          <p className="text-center text-sm text-muted-foreground">
            &copy; {currentYear} DataQuality BI. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}