import { NextRequest, NextResponse } from 'next/server';
import { pgOrganizationService } from '@/services/database/pg-organizations';

interface OnboardingData {
  organizationId?: string;
  companyName?: string;
  slug?: string;
  companyIndustry?: string;
  companySize?: 'micro' | 'small' | 'medium' | 'large';
  companyDescription?: string;
  companyWebsite?: string;
  companyPhone?: string;
  companyAddress?: string;
  companyCity?: string;
  companyCountry?: string;
  businessModel?: string;
  mainRevenueSource?: string;
  targetMetrics?: string[];
  currentDataSources?: string[];
  dataFrequency?: string;
  dataVolume?: string;
  step?: number;
  completed?: boolean;
}

// POST /api/onboarding - Save/Update onboarding data
export async function POST(request: NextRequest) {
  try {
    const data: OnboardingData = await request.json();
    
    // TODO: Get current user from session/JWT
    const userId = 'a1a1a1a1-b2b2-c3c3-d4d4-e5e5e5e5e5e5'; // Mock user ID
    
    if (!data.organizationId && !data.companyName) {
      return NextResponse.json(
        { error: 'Organization ID or company name is required' },
        { status: 400 }
      );
    }

    let organization;

    // If creating new organization (first time onboarding)
    if (!data.organizationId && data.companyName && data.slug) {
      organization = await pgOrganizationService.create({
        name: data.companyName,
        slug: data.slug,
        company_industry: data.companyIndustry,
        company_size: data.companySize,
        company_description: data.companyDescription,
        company_website: data.companyWebsite,
        company_phone: data.companyPhone,
        company_address: data.companyAddress,
        company_city: data.companyCity,
        company_country: data.companyCountry,
        business_model: data.businessModel,
        main_revenue_source: data.mainRevenueSource,
        target_metrics: data.targetMetrics,
        data_sources_info: data.currentDataSources?.map(source => ({
          type: source,
          frequency: data.dataFrequency,
          volume: data.dataVolume
        }))
      }, userId);

      // Update onboarding step
      organization = await pgOrganizationService.updateOnboarding(
        organization.id,
        {
          onboarding_step: data.step || 1,
          onboarding_completed: data.completed || false
        },
        userId
      );
    } 
    // If updating existing organization
    else if (data.organizationId) {
      organization = await pgOrganizationService.updateOnboarding(
        data.organizationId,
        {
          company_industry: data.companyIndustry,
          company_size: data.companySize,
          company_description: data.companyDescription,
          company_website: data.companyWebsite,
          company_phone: data.companyPhone,
          company_address: data.companyAddress,
          company_city: data.companyCity,
          company_country: data.companyCountry,
          business_model: data.businessModel,
          main_revenue_source: data.mainRevenueSource,
          target_metrics: data.targetMetrics,
          data_sources_info: data.currentDataSources?.map(source => ({
            type: source,
            frequency: data.dataFrequency,
            volume: data.dataVolume
          })),
          onboarding_step: data.step || 1,
          onboarding_completed: data.completed || false
        },
        userId
      );
    } else {
      return NextResponse.json(
        { error: 'Invalid request data' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      organization,
      message: 'Onboarding data saved successfully'
    });

  } catch (error) {
    console.error('Error saving onboarding data:', error);
    return NextResponse.json(
      { 
        error: 'Failed to save onboarding data',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

// GET /api/onboarding?orgId=<id> - Get onboarding status
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const orgId = searchParams.get('orgId');
    
    if (!orgId) {
      return NextResponse.json(
        { error: 'Organization ID is required' },
        { status: 400 }
      );
    }

    // TODO: Get current user from session/JWT
    const userId = 'a1a1a1a1-b2b2-c3c3-d4d4-e5e5e5e5e5e5'; // Mock user ID
    
    const organization = await pgOrganizationService.getById(orgId, userId);
    
    if (!organization) {
      return NextResponse.json(
        { error: 'Organization not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      onboarding: {
        completed: organization.onboarding_completed || false,
        step: organization.onboarding_step || 0,
        companyInfo: {
          name: organization.name,
          industry: organization.company_industry,
          size: organization.company_size,
          description: organization.company_description,
          website: organization.company_website,
          phone: organization.company_phone,
          address: organization.company_address,
          city: organization.company_city,
          country: organization.company_country,
          businessModel: organization.business_model,
          mainRevenueSource: organization.main_revenue_source
        },
        targetMetrics: organization.target_metrics || [],
        dataSourcesInfo: organization.data_sources_info || []
      }
    });

  } catch (error) {
    console.error('Error fetching onboarding data:', error);
    return NextResponse.json(
      { 
        error: 'Failed to fetch onboarding data',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}