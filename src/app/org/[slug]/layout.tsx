import { Suspense } from 'react';
import { notFound, redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { OrganizationProvider } from '@/components/providers/organization-provider';
import { pgOrganizationService } from '@/services/database/pg-organizations';
import { JWTService } from '@/services/auth/jwt';
import { SidebarProvider } from '@/components/ui/sidebar';
import { EnhancedSidebar } from '@/components/navigation/enhanced-sidebar';
import { DynamicLayoutContent } from '@/components/layout/dynamic-layout-content';

interface OrganizationLayoutProps {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}

// Get organization from database
async function getOrganization(slug: string) {
  try {
    // TODO: In production, get user ID from session/JWT token
    // For now, we'll try to get the organization without user restriction
    const organization = await pgOrganizationService.getBySlug(slug);
    
    if (!organization) {
      return null;
    }
    
    // Parse settings if it's a string
    const settings = typeof organization.settings === 'string' 
      ? JSON.parse(organization.settings) 
      : organization.settings;
    
    return {
      id: organization.id,
      slug: organization.slug,
      name: organization.name,
      logo: organization.logo,
      theme: {
        primary: organization.primary_color,
        secondary: organization.secondary_color,
        accent: settings?.theme?.primaryColor || organization.primary_color,
      },
      settings: {
        features: Object.keys(settings?.features || {}).filter(key => settings.features[key]),
        plan: 'enterprise', // This could be derived from settings
        ...settings
      }
    };
  } catch (error) {
    console.error('Error fetching organization:', error);
    return null;
  }
}

async function getCurrentUser() {
  try {
    // Get headers from the request
    const headersList = await headers();
    
    // Get user ID from middleware headers (set by our JWT middleware)
    const userId = headersList.get('x-user-id');
    const userEmail = headersList.get('x-user-email');
    const userRole = headersList.get('x-user-role');
    const organizationId = headersList.get('x-organization-id');
    
    if (!userId || !userEmail) {
      return null;
    }
    
    return {
      id: userId,
      email: userEmail,
      name: headersList.get('x-user-name') || userEmail,
      role: userRole as 'admin' | 'manager' | 'analyst' | 'viewer',
      organizationId: organizationId,
      organizations: [] // Can be populated later if needed
    };
  } catch (error) {
    console.error('Error getting current user:', error);
    return null;
  }
}


export default async function OrganizationLayout({
  children,
  params,
}: OrganizationLayoutProps) {
  const { slug } = await params;
  
  try {
    // Get organization and user data
    const [organization, user] = await Promise.all([
      getOrganization(slug),
      getCurrentUser()
    ]);

    // Handle organization not found
    if (!organization) {
      notFound();
    }

    // Handle user not authenticated (should be handled by middleware, but double-check)
    if (!user) {
      redirect(`/auth/login?redirect=/org/${slug}`);
    }

    // Check if organization needs setup (except when already on setup page)
    const headersList = await headers();
    const pathname = headersList.get('x-pathname') || '';
    const isOnSetupPage = pathname.includes('/setup');
    
    // Get organization details to check onboarding status
    const orgData = await pgOrganizationService.getBySlug(slug);
    if (orgData && !orgData.onboarding_completed && !isOnSetupPage) {
      redirect(`/org/${slug}/setup`);
    }

    return (
      <OrganizationProvider organization={organization} user={user}>
        <SidebarProvider
          style={{
            "--sidebar-width": "16rem",
            "--header-height": "3.5rem",
          } as React.CSSProperties}
          className="relative"
        >
          <EnhancedSidebar organization={organization} user={user} />
          <DynamicLayoutContent>
            {children}
          </DynamicLayoutContent>
        </SidebarProvider>
      </OrganizationProvider>
    );
  } catch (error) {
    console.error('Error in OrganizationLayout:', error);
    notFound();
  }
}

// Generate metadata for the organization
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const organization = await getOrganization(slug);
  
  if (!organization) {
    return {
      title: 'Organization Not Found | DataQuality BI',
    };
  }
  
  return {
    title: `${organization.name} - Dashboard | DataQuality BI`,
    description: `Data quality dashboard and analytics for ${organization.name}. Monitor data quality metrics, track trends, and ensure data reliability.`,
  };
}