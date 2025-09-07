import { NextRequest, NextResponse } from 'next/server';
import { pgOrganizationService } from '@/services/database/pg-organizations';
import { customDashboardService } from '@/services/database/pg-custom-dashboards';

export async function GET(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    
    if (!slug) {
      return NextResponse.json(
        { error: 'Slug is required' },
        { status: 400 }
      );
    }

    // TODO: Get current user from session/JWT
    const userId = 'a1a1a1a1-b2b2-c3c3-d4d4-e5e5e5e5e5e5'; // Mock user ID

    // Obtener organización por slug
    const organization = await pgOrganizationService.getBySlug(slug, userId);
    
    if (!organization) {
      return NextResponse.json(
        { error: 'Organization not found' },
        { status: 404 }
      );
    }

    // Obtener resumen del dashboard
    const summary = await customDashboardService.getDashboardSummary(organization.id, userId);

    const responseData = {
      organization: {
        id: organization.id,
        name: organization.name,
        slug: organization.slug,
        onboarding_completed: organization.onboarding_completed || false,
        ...summary
      }
    };

    return NextResponse.json(responseData);

  } catch (error) {
    console.error('Error fetching organization by slug:', error);
    return NextResponse.json(
      { 
        error: 'Failed to fetch organization',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}