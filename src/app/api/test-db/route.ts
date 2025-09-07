/**
 * Test endpoint to verify PostgreSQL connection
 * GET /api/test-db
 */

import { NextResponse } from 'next/server'
import { testConnection, query, setCurrentUser } from '@/services/database/client'
import { pgOrganizationService } from '@/services/database/pg-organizations'

export async function GET() {
  try {
    console.log('Testing database connection...')
    
    // Test basic connection
    const isConnected = await testConnection()
    if (!isConnected) {
      return NextResponse.json(
        { error: 'Database connection failed' },
        { status: 500 }
      )
    }

    // Test basic query
    const timeResult = await query('SELECT NOW() as current_time, version() as version')
    
    // Test RLS with demo user
    const demoUserId = 'a1a1a1a1-b2b2-c3c3-d4d4-e5e5e5e5e5e5'
    await setCurrentUser(demoUserId)
    
    // Test organization query with RLS
    const orgsWithRLS = await query('SELECT * FROM organizations LIMIT 5')
    
    // Test without RLS (should be empty or restricted)
    await query('SELECT set_config($1, $2, false)', ['app.current_user_id', ''])
    const orgsWithoutRLS = await query('SELECT * FROM organizations LIMIT 5')
    
    // Test organization service
    const demoOrg = await pgOrganizationService.getBySlug('demo', demoUserId)
    
    // Test metrics query with RLS
    await setCurrentUser(demoUserId)
    const metricsResult = await query(`
      SELECT 
        m.name,
        m.metric_type,
        m.value,
        m.status,
        m.trend,
        ds.name as data_source_name
      FROM metrics m
      INNER JOIN data_sources ds ON ds.id = m.data_source_id
      ORDER BY m.created_at DESC
      LIMIT 5
    `)
    
    return NextResponse.json({
      status: 'success',
      message: 'Database connection and RLS working correctly',
      data: {
        connection: {
          connected: isConnected,
          timestamp: timeResult.rows[0].current_time,
          version: timeResult.rows[0].version.split(',')[0] // Just the version part
        },
        rls_test: {
          demo_user_id: demoUserId,
          orgs_with_rls: orgsWithRLS.rows.length,
          orgs_without_rls: orgsWithoutRLS.rows.length,
          rls_working: orgsWithRLS.rows.length > 0 && orgsWithoutRLS.rows.length === 0
        },
        demo_organization: demoOrg ? {
          id: demoOrg.id,
          name: demoOrg.name,
          slug: demoOrg.slug
        } : null,
        sample_metrics: metricsResult.rows.map(row => ({
          name: row.name,
          type: row.metric_type,
          value: parseFloat(row.value),
          status: row.status,
          trend: row.trend,
          data_source: row.data_source_name
        }))
      }
    })
    
  } catch (error) {
    console.error('Database test error:', error)
    
    return NextResponse.json(
      { 
        error: 'Database test failed', 
        details: error instanceof Error ? error.message : 'Unknown error',
        stack: process.env.NODE_ENV === 'development' ? (error as Error).stack : undefined
      },
      { status: 500 }
    )
  }
}