/**
 * Servicio para dashboards personalizados por organización
 * Maneja archivos subidos, datasets procesados y configuraciones de dashboard
 */

import { query, setCurrentUser, transaction } from './client'

// Interfaces
export interface UploadedFile {
  id: string
  organization_id: string
  uploaded_by: string
  original_filename: string
  file_path: string
  file_size: number
  mime_type: string
  upload_date: string
  processing_status: 'pending' | 'processing' | 'completed' | 'error'
  processing_result?: any
  error_message?: string
  metadata: any
  created_at: string
  updated_at: string
}

export interface Dataset {
  id: string
  organization_id: string
  uploaded_file_id: string
  name: string
  description?: string
  schema_info: any
  row_count: number
  column_count: number
  data_types: any
  data_quality_score?: number
  suggested_charts?: any
  created_at: string
  updated_at: string
}

export interface DashboardConfig {
  id: string
  organization_id: string
  name: string
  description?: string
  layout_type: 'auto' | 'executive' | 'analytics' | 'operations' | 'financial' | 'custom'
  is_active: boolean
  config: any
  widgets: any[]
  data_sources: any[]
  created_at: string
  updated_at: string
}

export interface DashboardWidget {
  id: string
  dashboard_config_id: string
  dataset_id?: string
  widget_type: 'kpi' | 'line_chart' | 'bar_chart' | 'pie_chart' | 'area_chart' | 'table' | 'gauge' | 'number'
  title: string
  description?: string
  position_x: number
  position_y: number
  width: number
  height: number
  config: any
  data_query?: any
  is_visible: boolean
  created_at: string
  updated_at: string
}

export interface CalculatedMetric {
  id: string
  organization_id: string
  dataset_id: string
  metric_name: string
  metric_type: 'sum' | 'avg' | 'count' | 'min' | 'max' | 'growth' | 'percentage' | 'ratio'
  metric_value: number
  metric_category?: string
  calculation_formula?: any
  period_start?: string
  period_end?: string
  metadata: any
  calculated_at: string
  created_at: string
}

export class CustomDashboardService {

  // === UPLOADED FILES ===

  async createUploadedFile(data: {
    organization_id: string
    uploaded_by: string
    original_filename: string
    file_path: string
    file_size: number
    mime_type: string
    metadata?: any
  }, userId?: string): Promise<UploadedFile> {
    try {
      if (userId) {
        await setCurrentUser(userId)
      }

      const result = await query(`
        INSERT INTO uploaded_files (
          organization_id, uploaded_by, original_filename, 
          file_path, file_size, mime_type, metadata
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *
      `, [
        data.organization_id,
        data.uploaded_by,
        data.original_filename,
        data.file_path,
        data.file_size,
        data.mime_type,
        JSON.stringify(data.metadata || {})
      ])

      return result.rows[0] as UploadedFile
    } catch (error) {
      console.error('Error creating uploaded file:', error)
      throw new Error('Failed to create uploaded file record')
    }
  }

  async updateFileProcessingStatus(
    fileId: string,
    status: 'pending' | 'processing' | 'completed' | 'error',
    result?: any,
    errorMessage?: string,
    userId?: string
  ): Promise<UploadedFile> {
    try {
      if (userId) {
        await setCurrentUser(userId)
      }

      const result_query = await query(`
        UPDATE uploaded_files 
        SET processing_status = $1, 
            processing_result = $2, 
            error_message = $3,
            updated_at = NOW()
        WHERE id = $4
        RETURNING *
      `, [status, result ? JSON.stringify(result) : null, errorMessage, fileId])

      if (result_query.rows.length === 0) {
        throw new Error('File not found or access denied')
      }

      return result_query.rows[0] as UploadedFile
    } catch (error) {
      console.error('Error updating file processing status:', error)
      throw new Error('Failed to update file processing status')
    }
  }

  async getUploadedFilesByOrganization(organizationId: string, userId?: string): Promise<UploadedFile[]> {
    try {
      if (userId) {
        await setCurrentUser(userId)
      }

      const result = await query(`
        SELECT * FROM uploaded_files 
        WHERE organization_id = $1
        ORDER BY upload_date DESC
      `, [organizationId])

      return result.rows as UploadedFile[]
    } catch (error) {
      console.error('Error fetching uploaded files:', error)
      throw new Error('Failed to fetch uploaded files')
    }
  }

  // === DATASETS ===

  async createDataset(data: {
    organization_id: string
    uploaded_file_id: string
    name: string
    description?: string
    schema_info: any
    row_count: number
    column_count: number
    data_types: any
    data_quality_score?: number
    suggested_charts?: any
  }, userId?: string): Promise<Dataset> {
    try {
      if (userId) {
        await setCurrentUser(userId)
      }

      const result = await query(`
        INSERT INTO datasets (
          organization_id, uploaded_file_id, name, description,
          schema_info, row_count, column_count, data_types,
          data_quality_score, suggested_charts
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        RETURNING *
      `, [
        data.organization_id,
        data.uploaded_file_id,
        data.name,
        data.description,
        JSON.stringify(data.schema_info),
        data.row_count,
        data.column_count,
        JSON.stringify(data.data_types),
        data.data_quality_score,
        data.suggested_charts ? JSON.stringify(data.suggested_charts) : null
      ])

      return result.rows[0] as Dataset
    } catch (error) {
      console.error('Error creating dataset:', error)
      throw new Error('Failed to create dataset')
    }
  }

  async getDatasetsByOrganization(organizationId: string, userId?: string): Promise<Dataset[]> {
    try {
      if (userId) {
        await setCurrentUser(userId)
      }

      const result = await query(`
        SELECT d.*, uf.original_filename 
        FROM datasets d
        JOIN uploaded_files uf ON d.uploaded_file_id = uf.id
        WHERE d.organization_id = $1
        ORDER BY d.created_at DESC
      `, [organizationId])

      return result.rows as Dataset[]
    } catch (error) {
      console.error('Error fetching datasets:', error)
      throw new Error('Failed to fetch datasets')
    }
  }

  // === DASHBOARD CONFIGS ===

  async createOrUpdateDashboardConfig(data: {
    organization_id: string
    name?: string
    description?: string
    layout_type?: 'auto' | 'executive' | 'analytics' | 'operations' | 'financial' | 'custom'
    config?: any
    widgets?: any[]
    data_sources?: any[]
  }, userId?: string): Promise<DashboardConfig> {
    try {
      if (userId) {
        await setCurrentUser(userId)
      }

      // Verificar si ya existe un dashboard para esta organización
      const existing = await query(`
        SELECT * FROM dashboard_configs 
        WHERE organization_id = $1 AND is_active = true
        LIMIT 1
      `, [data.organization_id])

      if (existing.rows.length > 0) {
        // Actualizar existente
        const result = await query(`
          UPDATE dashboard_configs 
          SET name = COALESCE($1, name),
              description = COALESCE($2, description),
              layout_type = COALESCE($3, layout_type),
              config = COALESCE($4, config),
              widgets = COALESCE($5, widgets),
              data_sources = COALESCE($6, data_sources),
              updated_at = NOW()
          WHERE id = $7
          RETURNING *
        `, [
          data.name,
          data.description,
          data.layout_type,
          data.config ? JSON.stringify(data.config) : null,
          data.widgets ? JSON.stringify(data.widgets) : null,
          data.data_sources ? JSON.stringify(data.data_sources) : null,
          existing.rows[0].id
        ])

        return result.rows[0] as DashboardConfig
      } else {
        // Crear nuevo
        const result = await query(`
          INSERT INTO dashboard_configs (
            organization_id, name, description, layout_type,
            config, widgets, data_sources
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7)
          RETURNING *
        `, [
          data.organization_id,
          data.name || 'Mi Dashboard',
          data.description,
          data.layout_type || 'auto',
          JSON.stringify(data.config || {}),
          JSON.stringify(data.widgets || []),
          JSON.stringify(data.data_sources || [])
        ])

        return result.rows[0] as DashboardConfig
      }
    } catch (error) {
      console.error('Error creating/updating dashboard config:', error)
      throw new Error('Failed to create/update dashboard config')
    }
  }

  async getDashboardConfig(organizationId: string, userId?: string): Promise<DashboardConfig | null> {
    try {
      if (userId) {
        await setCurrentUser(userId)
      }

      const result = await query(`
        SELECT * FROM dashboard_configs 
        WHERE organization_id = $1 AND is_active = true
        ORDER BY updated_at DESC
        LIMIT 1
      `, [organizationId])

      return result.rows[0] as DashboardConfig || null
    } catch (error) {
      console.error('Error fetching dashboard config:', error)
      throw new Error('Failed to fetch dashboard config')
    }
  }

  // === CALCULATED METRICS ===

  async saveCalculatedMetrics(
    organizationId: string,
    datasetId: string,
    metrics: Array<{
      metric_name: string
      metric_type: 'sum' | 'avg' | 'count' | 'min' | 'max' | 'growth' | 'percentage' | 'ratio'
      metric_value: number
      metric_category?: string
      calculation_formula?: any
      period_start?: string
      period_end?: string
      metadata?: any
    }>,
    userId?: string
  ): Promise<CalculatedMetric[]> {
    try {
      if (userId) {
        await setCurrentUser(userId)
      }

      const results = await Promise.all(
        metrics.map(metric => 
          query(`
            INSERT INTO calculated_metrics (
              organization_id, dataset_id, metric_name, metric_type,
              metric_value, metric_category, calculation_formula,
              period_start, period_end, metadata
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
            RETURNING *
          `, [
            organizationId,
            datasetId,
            metric.metric_name,
            metric.metric_type,
            metric.metric_value,
            metric.metric_category,
            metric.calculation_formula ? JSON.stringify(metric.calculation_formula) : null,
            metric.period_start,
            metric.period_end,
            JSON.stringify(metric.metadata || {})
          ])
        )
      )

      return results.map(result => result.rows[0] as CalculatedMetric)
    } catch (error) {
      console.error('Error saving calculated metrics:', error)
      throw new Error('Failed to save calculated metrics')
    }
  }

  async getCalculatedMetrics(organizationId: string, userId?: string): Promise<CalculatedMetric[]> {
    try {
      if (userId) {
        await setCurrentUser(userId)
      }

      const result = await query(`
        SELECT cm.*, d.name as dataset_name
        FROM calculated_metrics cm
        JOIN datasets d ON cm.dataset_id = d.id
        WHERE cm.organization_id = $1
        ORDER BY cm.calculated_at DESC
      `, [organizationId])

      return result.rows as CalculatedMetric[]
    } catch (error) {
      console.error('Error fetching calculated metrics:', error)
      throw new Error('Failed to fetch calculated metrics')
    }
  }

  // === DATASET ROWS ===

  async createDatasetRow(
    datasetId: string,
    rowData: any,
    rowIndex: number,
    userId?: string
  ): Promise<void> {
    try {
      if (userId) {
        await setCurrentUser(userId)
      }

      await query(`
        INSERT INTO dataset_rows (dataset_id, row_index, row_data)
        VALUES ($1, $2, $3)
      `, [datasetId, rowIndex, JSON.stringify(rowData)])
    } catch (error) {
      console.error('Error creating dataset row:', error)
      throw new Error('Failed to create dataset row')
    }
  }

  // === UTILITY METHODS ===

  async getDashboardSummary(organizationId: string, userId?: string): Promise<{
    files_count: number
    datasets_count: number
    metrics_count: number
    has_dashboard: boolean
    latest_upload?: string
  }> {
    try {
      if (userId) {
        await setCurrentUser(userId)
      }

      const result = await query(`
        SELECT 
          (SELECT COUNT(*) FROM uploaded_files WHERE organization_id = $1) as files_count,
          (SELECT COUNT(*) FROM datasets WHERE organization_id = $1) as datasets_count,
          (SELECT COUNT(*) FROM calculated_metrics WHERE organization_id = $1) as metrics_count,
          (SELECT COUNT(*) > 0 FROM dashboard_configs WHERE organization_id = $1 AND is_active = true) as has_dashboard,
          (SELECT MAX(upload_date) FROM uploaded_files WHERE organization_id = $1) as latest_upload
      `, [organizationId])

      return result.rows[0]
    } catch (error) {
      console.error('Error fetching dashboard summary:', error)
      throw new Error('Failed to fetch dashboard summary')
    }
  }
}

// Export singleton instance
export const customDashboardService = new CustomDashboardService()