import { NextRequest, NextResponse } from 'next/server';
import { mockDashboardMetrics, refreshDashboardMetrics } from '@/services/mock/dashboard-data';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const organizationId = searchParams.get('organizationId');

    if (!organizationId) {
      return NextResponse.json({ error: 'Organization ID required' }, { status: 400 });
    }

    // Simulate slight variations for real-time effect
    const metrics = refreshDashboardMetrics();
    return NextResponse.json({ metrics });
  } catch (error) {
    console.error('Error fetching dashboard metrics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch dashboard metrics' },
      { status: 500 }
    );
  }
}