import { NextRequest, NextResponse } from 'next/server';
import { mockDataQualityScores, mockDataSources } from '@/services/mock/dashboard-data';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const organizationId = searchParams.get('organizationId');

    if (!organizationId) {
      return NextResponse.json({ error: 'Organization ID required' }, { status: 400 });
    }

    // Add slight variations for realistic effect and map to component expected format
    const scores = mockDataQualityScores.map(score => ({
      dimension: score.metric, // Rename 'metric' to 'dimension' for component
      score: Math.max(0, Math.min(100, score.value + (Math.random() - 0.5) * 2)), // Rename 'value' to 'score'
      threshold: score.threshold,
      status: score.status,
      trend: score.trend,
      lastUpdated: new Date().toISOString()
    }));

    const dataSources = mockDataSources.map(source => ({
      ...source,
      quality: Math.max(0, Math.min(100, source.quality + (Math.random() - 0.5) * 3)),
      lastSync: Math.random() > 0.7 ? 
        `hace ${Math.floor(Math.random() * 30) + 1} minutos` : 
        source.lastSync
    }));

    return NextResponse.json({ scores, dataSources });
  } catch (error) {
    console.error('Error fetching data quality information:', error);
    return NextResponse.json(
      { error: 'Failed to fetch data quality information' },
      { status: 500 }
    );
  }
}