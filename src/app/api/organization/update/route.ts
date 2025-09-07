import { NextRequest, NextResponse } from 'next/server';
import { JWTService } from '@/services/auth/jwt';
import { pgOrganizationService } from '@/services/database/pg-organizations';

interface OrganizationUpdateData {
  companyIndustry?: string;
  companySize?: string;
  companyDescription?: string;
  companyWebsite?: string;
  companyPhone?: string;
  companyAddress?: string;
  companyCity?: string;
  companyCountry?: string;
  businessModel?: string;
  mainRevenueSource?: string;
}

export async function PUT(request: NextRequest) {
  try {
    // Get current user from JWT
    const currentUser = await JWTService.getCurrentUser(request);
    
    if (!currentUser) {
      return NextResponse.json(
        { error: 'No autorizado. Se requiere autenticación.' },
        { status: 401 }
      );
    }

    const data: OrganizationUpdateData = await request.json();
    
    // Update organization data
    const updatedOrganization = await pgOrganizationService.updateOnboarding(
      currentUser.organizationId,
      {
        company_industry: data.companyIndustry,
        company_size: data.companySize as 'micro' | 'small' | 'medium' | 'large',
        company_description: data.companyDescription,
        company_website: data.companyWebsite,
        company_phone: data.companyPhone,
        company_address: data.companyAddress,
        company_city: data.companyCity,
        company_country: data.companyCountry || 'Chile',
        business_model: data.businessModel,
        main_revenue_source: data.mainRevenueSource,
        onboarding_step: 1, // Mark step 1 as completed
        onboarding_completed: true, // Mark onboarding as completed
      }
    );

    if (!updatedOrganization) {
      return NextResponse.json(
        { error: 'Organización no encontrada' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Información de la organización actualizada exitosamente',
      organization: updatedOrganization
    });

  } catch (error) {
    console.error('Error updating organization:', error);
    
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    );
  }
}