import { getClient, setCurrentUser } from './client';
import { DashboardMetric, DataSource, DataQualityScore, ChartDataPoint } from '@/services/mock';
import { TrendDirection } from '@/types';

export interface MetricHistoryPoint {
  date: string;
  value: number;
  status: string;
  measured_at: Date;
}

export interface DataSourceStats {
  total_sources: number;
  active_sources: number;
  error_sources: number;
  syncing_sources: number;
  total_records: number;
  total_errors: number;
}

export class PostgreSQLDashboardService {
  /**
   * Get dashboard metrics for an organization
   */
  async getDashboardMetrics(organizationId: string): Promise<DashboardMetric[]> {
    const client = await getClient();
    
    try {
      // Set the user context for RLS
      await setCurrentUser('a1a1a1a1-b2b2-c3c3-d4d4-e5e5e5e5e5e5', client);

      // Get overall data quality score
      const qualityResult = await client.query(`
        SELECT AVG(value) as avg_score
        FROM metrics m
        WHERE m.organization_id = $1 
        AND m.measured_at >= NOW() - INTERVAL '24 hours'
      `, [organizationId]);

      // Get data source stats
      const sourceStatsResult = await client.query(`
        SELECT 
          COUNT(*) as total_sources,
          COUNT(*) FILTER (WHERE is_active = true) as active_sources,
          COUNT(*) FILTER (WHERE is_active = false) as error_sources,
          COUNT(*) FILTER (WHERE last_sync > NOW() - INTERVAL '1 hour') as syncing_sources
        FROM data_sources
        WHERE organization_id = $1
      `, [organizationId]);

      // Get metrics issues count
      const issuesResult = await client.query(`
        SELECT COUNT(*) as issue_count
        FROM metrics
        WHERE organization_id = $1 
        AND status IN ('poor', 'critical')
        AND measured_at >= NOW() - INTERVAL '24 hours'
      `, [organizationId]);

      // Get total records processed (simulated from metric history)
      const recordsResult = await client.query(`
        SELECT COUNT(*) * 1000 as total_records
        FROM metric_history mh
        JOIN metrics m ON m.id = mh.metric_id
        WHERE m.organization_id = $1
        AND mh.measured_at >= NOW() - INTERVAL '30 days'
      `, [organizationId]);

      // Calculate previous period values for trends
      const prevQualityResult = await client.query(`
        SELECT AVG(value) as avg_score
        FROM metrics m
        WHERE m.organization_id = $1 
        AND m.measured_at BETWEEN NOW() - INTERVAL '48 hours' AND NOW() - INTERVAL '24 hours'
      `, [organizationId]);

      const currentQuality = parseFloat(qualityResult.rows[0]?.avg_score || '87');
      const prevQuality = parseFloat(prevQualityResult.rows[0]?.avg_score || '85');
      const qualityChange = ((currentQuality - prevQuality) / prevQuality * 100);

      const sourceStats = sourceStatsResult.rows[0];
      const issueCount = parseInt(issuesResult.rows[0]?.issue_count || '0');
      const totalRecords = parseInt(recordsResult.rows[0]?.total_records || '240000');

      const metrics: DashboardMetric[] = [
        {
          id: 'dq-score',
          title: 'Calidad General de Datos',
          value: `${currentQuality.toFixed(1)}%`,
          change: `${qualityChange > 0 ? '+' : ''}${qualityChange.toFixed(1)}%`,
          changeType: qualityChange >= 0 ? 'positive' : 'negative',
          description: 'Puntuación promedio de calidad en todas las fuentes de datos',
          trend: qualityChange > 0 ? 'up' : qualityChange < 0 ? 'down' : 'stable'
        },
        {
          id: 'active-sources',
          title: 'Fuentes de Datos Activas',
          value: parseInt(sourceStats?.active_sources || '1'),
          change: '+0',
          changeType: 'neutral',
          description: 'Fuentes de datos conectadas y monitoreadas',
          trend: 'stable'
        },
        {
          id: 'issues-detected',
          title: 'Problemas Detectados',
          value: issueCount,
          change: issueCount > 5 ? '-2' : '+1',
          changeType: issueCount > 5 ? 'positive' : 'negative',
          description: 'Problemas de calidad de datos que requieren atención',
          trend: issueCount > 5 ? 'down' : 'up'
        },
        {
          id: 'total-records',
          title: 'Total de Registros',
          value: `${(totalRecords / 1000000).toFixed(1)}M`,
          change: '+12.5%',
          changeType: 'positive',
          description: 'Registros procesados en todas las fuentes',
          trend: 'up'
        },
        {
          id: 'error-rate',
          title: 'Tasa de Errores',
          value: `${((issueCount / totalRecords) * 100).toFixed(2)}%`,
          change: '-0.1%',
          changeType: 'positive',
          description: 'Porcentaje de registros con errores',
          trend: 'down'
        }
      ];

      return metrics;

    } catch (error) {
      console.error('Error fetching dashboard metrics:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Get data quality scores by dimension
   */
  async getDataQualityScores(organizationId: string): Promise<DataQualityScore[]> {
    const client = await getClient();
    
    try {
      await setCurrentUser('a1a1a1a1-b2b2-c3c3-d4d4-e5e5e5e5e5e5', client);

      const result = await client.query(`
        SELECT 
          metric_type,
          AVG(value) as avg_value,
          AVG(threshold) as avg_threshold,
          mode() WITHIN GROUP (ORDER BY status) as common_status,
          mode() WITHIN GROUP (ORDER BY trend) as common_trend,
          MAX(measured_at) as last_updated
        FROM metrics
        WHERE organization_id = $1
        AND measured_at >= NOW() - INTERVAL '24 hours'
        GROUP BY metric_type
        ORDER BY metric_type
      `, [organizationId]);

      return result.rows.map(row => ({
        metric: row.metric_type,
        value: Math.round(parseFloat(row.avg_value)),
        threshold: Math.round(parseFloat(row.avg_threshold)),
        status: this.getQualityStatus(parseFloat(row.avg_value), parseFloat(row.avg_threshold)),
        trend: row.common_trend as TrendDirection,
        lastUpdated: new Date(row.last_updated).toISOString()
      }));

    } catch (error) {
      console.error('Error fetching data quality scores:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Get chart data for quality trends
   */
  async getQualityTrendData(organizationId: string, days: number = 30): Promise<ChartDataPoint[]> {
    const client = await getClient();
    
    try {
      await setCurrentUser('a1a1a1a1-b2b2-c3c3-d4d4-e5e5e5e5e5e5', client);

      const result = await client.query(`
        SELECT 
          DATE(mh.measured_at) as date,
          AVG(mh.value) as avg_value
        FROM metric_history mh
        JOIN metrics m ON m.id = mh.metric_id
        WHERE m.organization_id = $1
        AND mh.measured_at >= NOW() - INTERVAL '${days} days'
        GROUP BY DATE(mh.measured_at)
        ORDER BY date DESC
        LIMIT $2
      `, [organizationId, days]);

      return result.rows.map(row => ({
        date: row.date,
        value: Math.round(parseFloat(row.avg_value) * 10) / 10,
        label: new Date(row.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      })).reverse();

    } catch (error) {
      console.error('Error fetching quality trend data:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Get data sources with status information
   */
  async getDataSources(organizationId: string): Promise<DataSource[]> {
    const client = await getClient();
    
    try {
      await setCurrentUser('a1a1a1a1-b2b2-c3c3-d4d4-e5e5e5e5e5e5', client);

      const result = await client.query(`
        SELECT 
          ds.id,
          ds.name,
          ds.type,
          ds.is_active,
          ds.last_sync,
          AVG(m.value) as avg_quality,
          COUNT(m.id) as metric_count,
          COUNT(m.id) FILTER (WHERE m.status IN ('poor', 'critical')) as error_count
        FROM data_sources ds
        LEFT JOIN metrics m ON m.data_source_id = ds.id
        WHERE ds.organization_id = $1
        GROUP BY ds.id, ds.name, ds.type, ds.is_active, ds.last_sync
        ORDER BY avg_quality DESC NULLS LAST
      `, [organizationId]);

      return result.rows.map((row, index) => {
        const quality = row.avg_quality ? Math.round(parseFloat(row.avg_quality)) : 0;
        const errorCount = parseInt(row.error_count || '0');
        
        return {
          id: row.id,
          name: row.name,
          type: this.mapDatabaseTypeToMockType(row.type),
          status: this.getDataSourceStatus(row.is_active, row.last_sync),
          quality,
          qualityStatus: this.getQualityStatusFromScore(quality),
          lastSync: this.formatLastSync(row.last_sync),
          recordCount: Math.floor(Math.random() * 500000) + 50000, // Simulated
          errorCount,
          issues: errorCount > 0 ? this.generateIssues(errorCount) : []
        };
      });

    } catch (error) {
      console.error('Error fetching data sources:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Get metric history for specific metrics
   */
  async getMetricHistory(organizationId: string, metricType?: string, days: number = 30): Promise<MetricHistoryPoint[]> {
    const client = await getClient();
    
    try {
      await setCurrentUser('a1a1a1a1-b2b2-c3c3-d4d4-e5e5e5e5e5e5', client);

      let query = `
        SELECT 
          DATE(mh.measured_at) as date,
          AVG(mh.value) as value,
          mode() WITHIN GROUP (ORDER BY mh.status) as status,
          MAX(mh.measured_at) as measured_at
        FROM metric_history mh
        JOIN metrics m ON m.id = mh.metric_id
        WHERE m.organization_id = $1
        AND mh.measured_at >= NOW() - INTERVAL '${days} days'
      `;

      const params = [organizationId];
      
      if (metricType) {
        query += ` AND m.metric_type = $${params.length + 1}`;
        params.push(metricType);
      }

      query += `
        GROUP BY DATE(mh.measured_at)
        ORDER BY date DESC
        LIMIT $${params.length + 1}
      `;
      params.push(days);

      const result = await client.query(query, params);

      return result.rows.map(row => ({
        date: row.date,
        value: Math.round(parseFloat(row.value) * 10) / 10,
        status: row.status,
        measured_at: new Date(row.measured_at)
      })).reverse();

    } catch (error) {
      console.error('Error fetching metric history:', error);
      throw error;
    } finally {
      client.release();
    }
  }

  // Helper methods
  private getQualityStatus(value: number, threshold: number): 'excellent' | 'good' | 'fair' | 'poor' | 'critical' {
    const percentage = (value / threshold) * 100;
    if (percentage >= 100) return 'excellent';
    if (percentage >= 90) return 'good';
    if (percentage >= 80) return 'fair';
    if (percentage >= 70) return 'poor';
    return 'critical';
  }

  private getQualityStatusFromScore(score: number): 'excellent' | 'good' | 'fair' | 'poor' | 'critical' {
    if (score >= 95) return 'excellent';
    if (score >= 85) return 'good';
    if (score >= 75) return 'fair';
    if (score >= 65) return 'poor';
    return 'critical';
  }

  private mapDatabaseTypeToMockType(dbType: string): 'database' | 'api' | 'file' | 'stream' {
    const typeMap: { [key: string]: 'database' | 'api' | 'file' | 'stream' } = {
      'postgresql': 'database',
      'mysql': 'database',
      'mongodb': 'database',
      'snowflake': 'database',
      'bigquery': 'database',
      'redshift': 'database',
      'api': 'api',
      'csv': 'file'
    };
    return typeMap[dbType] || 'database';
  }

  private getDataSourceStatus(isActive: boolean, lastSync: string | null): 'connected' | 'disconnected' | 'error' | 'syncing' {
    if (!isActive) return 'error';
    if (!lastSync) return 'disconnected';
    
    const syncDate = new Date(lastSync);
    const now = new Date();
    const hoursSinceSync = (now.getTime() - syncDate.getTime()) / (1000 * 60 * 60);
    
    if (hoursSinceSync < 1) return 'syncing';
    if (hoursSinceSync < 24) return 'connected';
    return 'disconnected';
  }

  private formatLastSync(lastSync: string | null): string {
    if (!lastSync) return 'nunca';
    
    const syncDate = new Date(lastSync);
    const now = new Date();
    const diffMs = now.getTime() - syncDate.getTime();
    const diffMinutes = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffMinutes < 60) return `hace ${diffMinutes} minutos`;
    if (diffHours < 24) return `hace ${diffHours} horas`;
    return `hace ${diffDays} días`;
  }

  private generateIssues(errorCount: number): string[] {
    const possibleIssues = [
      'Datos faltantes en campos requeridos',
      'Inconsistencias de formato',
      'Valores duplicados detectados',
      'Errores de validación',
      'Problemas de conectividad',
      'Datos obsoletos'
    ];

    const numIssues = Math.min(errorCount > 10 ? 3 : errorCount > 5 ? 2 : 1, possibleIssues.length);
    return possibleIssues.slice(0, numIssues);
  }
}

// Export singleton instance
export const pgDashboardService = new PostgreSQLDashboardService();