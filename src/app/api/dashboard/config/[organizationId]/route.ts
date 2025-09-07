import { NextRequest, NextResponse } from 'next/server';
import { customDashboardService } from '@/services/database/pg-custom-dashboards';

export async function GET(request: NextRequest, { params }: { params: { organizationId: string } }) {
  try {
    const { organizationId } = params;
    
    if (!organizationId) {
      return NextResponse.json(
        { error: 'Organization ID is required' },
        { status: 400 }
      );
    }

    // TODO: Get current user from session/JWT
    const userId = 'a1a1a1a1-b2b2-c3c3-d4d4-e5e5e5e5e5e5'; // Mock user ID

    const config = await customDashboardService.getDashboardConfig(organizationId, userId);

    return NextResponse.json({
      success: true,
      config
    });

  } catch (error) {
    console.error('Error fetching dashboard config:', error);
    return NextResponse.json(
      { 
        error: 'Failed to fetch dashboard config',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest, { params }: { params: { organizationId: string } }) {
  try {
    const { organizationId } = params;
    const data = await request.json();
    
    if (!organizationId) {
      return NextResponse.json(
        { error: 'Organization ID is required' },
        { status: 400 }
      );
    }

    // TODO: Get current user from session/JWT
    const userId = 'a1a1a1a1-b2b2-c3c3-d4d4-e5e5e5e5e5e5'; // Mock user ID

    const config = await customDashboardService.createOrUpdateDashboardConfig({
      organization_id: organizationId,
      ...data
    }, userId);

    return NextResponse.json({
      success: true,
      config
    });

  } catch (error) {
    console.error('Error creating/updating dashboard config:', error);
    return NextResponse.json(
      { 
        error: 'Failed to create/update dashboard config',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}