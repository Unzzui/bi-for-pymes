/**
 * Data quality metrics service for multi-tenant operations
 * Handles CRUD operations for metrics with organization-based access control
 */

import { createClient } from '@/services/supabase/client'
import { createServerClient } from '@/services/supabase/server'
import type { 
  Metric, 
  MetricHistory, 
  DataSource,
  Inserts, 
  Updates, 
  MetricWithSource, 
  MetricWithHistory,
  DataQualityMetric,
  QualityStatus,
  TrendDirection
} from '@/types/supabase'

export interface MetricService {
  // Create operations
  create(data: Inserts<'metrics'>): Promise<Metric | null>
  createHistory(metricId: string, value: number, status: QualityStatus): Promise<MetricHistory | null>
  
  // Read operations
  getById(id: string): Promise<MetricWithSource | null>
  getByOrganization(organizationId: string): Promise<MetricWithSource[]>
  getByDataSource(dataSourceId: string): Promise<Metric[]>
  getByType(organizationId: string, metricType: DataQualityMetric): Promise<Metric[]>
  getWithHistory(id: string, days?: number): Promise<MetricWithHistory | null>
  getMetricsHistory(organizationId: string, days?: number): Promise<MetricWithHistory[]>
  getLatestMetrics(organizationId: string): Promise<Metric[]>
  getMetricsSummary(organizationId: string): Promise<MetricsSummary>
  
  // Update operations
  update(id: string, data: Updates<'metrics'>): Promise<Metric | null>
  updateValue(id: string, value: number): Promise<Metric | null>
  
  // Delete operations
  delete(id: string): Promise<boolean>
  deleteHistory(metricId: string, days?: number): Promise<boolean>
}

export interface MetricsSummary {
  totalMetrics: number
  byStatus: Record<QualityStatus, number>
  byType: Record<DataQualityMetric, number>
  averageScore: number
  trending: {
    improving: number
    declining: number
    stable: number
  }
}

// Client-side metrics service
export class ClientMetricService implements MetricService {
  private supabase = createClient()

  async create(data: Inserts<'metrics'>): Promise<Metric | null> {
    try {
      const { data: metric, error } = await this.supabase
        .from('metrics')
        .insert({
          ...data,
          measured_at: data.measured_at || new Date().toISOString()
        })
        .select()
        .single()

      if (error) {
        console.error('Metric creation error:', error)
        return null
      }

      // Create initial history record
      if (metric) {
        await this.createHistory(metric.id, metric.value, metric.status)
      }

      return metric
    } catch (error) {
      console.error('Metric creation error:', error)
      return null
    }
  }

  async createHistory(metricId: string, value: number, status: QualityStatus): Promise<MetricHistory | null> {
    try {
      const { data: history, error } = await this.supabase
        .from('metric_history')
        .insert({
          metric_id: metricId,
          value,
          status,
          measured_at: new Date().toISOString()
        })
        .select()
        .single()

      if (error) {
        console.error('Metric history creation error:', error)
        return null
      }

      return history
    } catch (error) {
      console.error('Metric history creation error:', error)
      return null
    }
  }

  async getById(id: string): Promise<MetricWithSource | null> {
    try {
      const { data: metric, error } = await this.supabase
        .from('metrics')
        .select(`
          *,
          data_source:data_sources(*)
        `)
        .eq('id', id)
        .single()

      if (error) {
        console.error('Metric fetch error:', error)
        return null
      }

      return metric as MetricWithSource
    } catch (error) {
      console.error('Metric fetch error:', error)
      return null
    }
  }

  async getByOrganization(organizationId: string): Promise<MetricWithSource[]> {
    try {
      const { data: metrics, error } = await this.supabase
        .from('metrics')
        .select(`
          *,
          data_source:data_sources(*)
        `)
        .eq('organization_id', organizationId)
        .order('measured_at', { ascending: false })

      if (error) {
        console.error('Metrics fetch error:', error)
        return []
      }

      return (metrics as MetricWithSource[]) || []
    } catch (error) {
      console.error('Metrics fetch error:', error)
      return []
    }
  }

  async getByDataSource(dataSourceId: string): Promise<Metric[]> {
    try {
      const { data: metrics, error } = await this.supabase
        .from('metrics')
        .select('*')
        .eq('data_source_id', dataSourceId)
        .order('measured_at', { ascending: false })

      if (error) {
        console.error('Metrics fetch error:', error)
        return []
      }

      return metrics || []
    } catch (error) {
      console.error('Metrics fetch error:', error)
      return []
    }
  }

  async getByType(organizationId: string, metricType: DataQualityMetric): Promise<Metric[]> {
    try {
      const { data: metrics, error } = await this.supabase
        .from('metrics')
        .select('*')
        .eq('organization_id', organizationId)
        .eq('metric_type', metricType)
        .order('measured_at', { ascending: false })

      if (error) {
        console.error('Metrics fetch error:', error)
        return []
      }

      return metrics || []
    } catch (error) {
      console.error('Metrics fetch error:', error)
      return []
    }
  }

  async getWithHistory(id: string, days = 30): Promise<MetricWithHistory | null> {
    try {
      const metric = await this.getById(id)
      if (!metric) return null

      const { data: history, error } = await this.supabase
        .from('metric_history')
        .select('*')
        .eq('metric_id', id)
        .gte('measured_at', new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString())
        .order('measured_at', { ascending: true })

      if (error) {
        console.error('Metric history fetch error:', error)
        return { ...metric, history: [] }
      }

      return { ...metric, history: history || [] }
    } catch (error) {
      console.error('Metric history fetch error:', error)
      return null
    }
  }

  async getMetricsHistory(organizationId: string, days = 30): Promise<MetricWithHistory[]> {
    try {
      const metrics = await this.getByOrganization(organizationId)
      const metricsWithHistory: MetricWithHistory[] = []

      for (const metric of metrics) {
        const metricWithHistory = await this.getWithHistory(metric.id, days)
        if (metricWithHistory) {
          metricsWithHistory.push(metricWithHistory)
        }
      }

      return metricsWithHistory
    } catch (error) {
      console.error('Metrics history fetch error:', error)
      return []
    }
  }

  async getLatestMetrics(organizationId: string): Promise<Metric[]> {
    try {
      const { data: metrics, error } = await this.supabase
        .from('metrics')
        .select('*')
        .eq('organization_id', organizationId)
        .order('measured_at', { ascending: false })
        .limit(50)

      if (error) {
        console.error('Latest metrics fetch error:', error)
        return []
      }

      return metrics || []
    } catch (error) {
      console.error('Latest metrics fetch error:', error)
      return []
    }
  }

  async getMetricsSummary(organizationId: string): Promise<MetricsSummary> {
    try {
      const metrics = await this.getByOrganization(organizationId)
      
      const summary: MetricsSummary = {
        totalMetrics: metrics.length,
        byStatus: {
          excellent: 0,
          good: 0,
          fair: 0,
          poor: 0,
          critical: 0
        },
        byType: {
          completeness: 0,
          accuracy: 0,
          consistency: 0,
          timeliness: 0,
          validity: 0,
          uniqueness: 0
        },
        averageScore: 0,
        trending: {
          improving: 0,
          declining: 0,
          stable: 0
        }
      }

      if (metrics.length === 0) return summary

      let totalScore = 0
      
      metrics.forEach(metric => {
        // Count by status
        summary.byStatus[metric.status]++
        
        // Count by type
        summary.byType[metric.metric_type]++
        
        // Add to total score
        totalScore += metric.value
        
        // Count trending
        summary.trending[metric.trend]++
      })

      summary.averageScore = totalScore / metrics.length

      return summary
    } catch (error) {
      console.error('Metrics summary fetch error:', error)
      return {
        totalMetrics: 0,
        byStatus: { excellent: 0, good: 0, fair: 0, poor: 0, critical: 0 },
        byType: { completeness: 0, accuracy: 0, consistency: 0, timeliness: 0, validity: 0, uniqueness: 0 },
        averageScore: 0,
        trending: { improving: 0, declining: 0, stable: 0 }
      }
    }
  }

  async update(id: string, data: Updates<'metrics'>): Promise<Metric | null> {
    try {
      const { data: metric, error } = await this.supabase
        .from('metrics')
        .update(data)
        .eq('id', id)
        .select()
        .single()

      if (error) {
        console.error('Metric update error:', error)
        return null
      }

      return metric
    } catch (error) {
      console.error('Metric update error:', error)
      return null
    }
  }

  async updateValue(id: string, value: number): Promise<Metric | null> {
    try {
      // Determine status based on threshold and value
      const currentMetric = await this.getById(id)
      if (!currentMetric) return null

      const threshold = currentMetric.threshold
      let status: QualityStatus
      let trend: TrendDirection = 'stable'

      if (value >= threshold * 0.9) {
        status = 'excellent'
      } else if (value >= threshold * 0.8) {
        status = 'good'
      } else if (value >= threshold * 0.6) {
        status = 'fair'
      } else if (value >= threshold * 0.4) {
        status = 'poor'
      } else {
        status = 'critical'
      }

      // Determine trend
      if (value > currentMetric.value) {
        trend = 'up'
      } else if (value < currentMetric.value) {
        trend = 'down'
      }

      const updatedMetric = await this.update(id, {
        value,
        status,
        trend,
        measured_at: new Date().toISOString()
      })

      // Create history record
      if (updatedMetric) {
        await this.createHistory(id, value, status)
      }

      return updatedMetric
    } catch (error) {
      console.error('Metric value update error:', error)
      return null
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      // Delete history first
      await this.deleteHistory(id)

      // Delete metric
      const { error } = await this.supabase
        .from('metrics')
        .delete()
        .eq('id', id)

      if (error) {
        console.error('Metric deletion error:', error)
        return false
      }

      return true
    } catch (error) {
      console.error('Metric deletion error:', error)
      return false
    }
  }

  async deleteHistory(metricId: string, days?: number): Promise<boolean> {
    try {
      let query = this.supabase
        .from('metric_history')
        .delete()
        .eq('metric_id', metricId)

      // If days specified, only delete history older than that
      if (days) {
        const cutoffDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString()
        query = query.lt('measured_at', cutoffDate)
      }

      const { error } = await query

      if (error) {
        console.error('Metric history deletion error:', error)
        return false
      }

      return true
    } catch (error) {
      console.error('Metric history deletion error:', error)
      return false
    }
  }
}

// Server-side metrics service (same implementation but with server client)
export class ServerMetricService extends ClientMetricService {
  protected supabase = createServerClient()
}

// Factory function to create the appropriate service instance
export const createMetricService = (isServer = false): MetricService => {
  return isServer ? new ServerMetricService() : new ClientMetricService()
}