/**
 * Database types for PostgreSQL direct connection
 * Matches the schema created in public_schema.sql
 */

// Enum types
export type UserRole = 'admin' | 'manager' | 'analyst' | 'viewer'
export type DataSourceType = 'postgresql' | 'mysql' | 'mongodb' | 'snowflake' | 'bigquery' | 'redshift' | 'api' | 'csv'
export type DataQualityMetric = 'completeness' | 'accuracy' | 'consistency' | 'timeliness' | 'validity' | 'uniqueness'
export type QualityStatus = 'excellent' | 'good' | 'fair' | 'poor' | 'critical'
export type TrendDirection = 'up' | 'down' | 'stable'

// Organization types
export interface Organization {
  id: string
  name: string
  slug: string
  logo?: string
  primary_color: string
  secondary_color: string
  settings: OrganizationSettings | string // Can be JSON string or parsed object
  created_at: string
  updated_at: string
}

export interface OrganizationSettings {
  allowRegistration: boolean
  requireEmailVerification: boolean
  theme: {
    mode: 'light' | 'dark' | 'system'
    primaryColor: string
    secondaryColor: string
    fontFamily: string
  }
  features: {
    dashboard: boolean
    reports: boolean
    dataQuality: boolean
    userManagement: boolean
    apiAccess: boolean
  }
}

// User types
export interface User {
  id: string
  email: string
  encrypted_password?: string
  email_confirmed_at?: string
  created_at: string
  updated_at: string
}

export interface UserProfile {
  id: string
  user_id: string
  organization_id: string
  email: string
  name: string
  avatar?: string
  role: UserRole
  created_at: string
  updated_at: string
  // Joined fields
  organization_name?: string
  organization_slug?: string
  user_created_at?: string
  email_confirmed_at?: string
}

// Dashboard types
export interface Dashboard {
  id: string
  organization_id: string
  name: string
  description?: string
  config: DashboardConfig | string
  is_public: boolean
  created_by?: string
  created_at: string
  updated_at: string
}

export interface DashboardConfig {
  layout: 'grid' | 'list'
  widgets: DashboardWidget[]
  filters?: {
    dateRange?: string
    dataSource?: string
    metrics?: string[]
  }
  theme?: {
    colors?: string[]
    showLegend?: boolean
    showGrid?: boolean
  }
}

export interface DashboardWidget {
  id: string
  type: 'kpi' | 'chart' | 'table' | 'metric' | 'activity'
  position: {
    x: number
    y: number
    width: number
    height: number
  }
  config: {
    title: string
    dataSource?: string
    chartType?: 'line' | 'bar' | 'pie' | 'area' | 'radar'
    metrics?: string[]
    filters?: any
  }
}

// Data Source types
export interface DataSource {
  id: string
  organization_id: string
  name: string
  type: DataSourceType
  connection_config: ConnectionConfig | string
  is_active: boolean
  last_sync?: string
  created_by?: string
  created_at: string
  updated_at: string
}

export interface ConnectionConfig {
  host?: string
  port?: number
  database?: string
  username?: string
  password?: string
  ssl?: boolean
  apiKey?: string
  apiUrl?: string
  authMethod?: string
  customConfig?: Record<string, any>
}

// Metrics types
export interface Metric {
  id: string
  organization_id: string
  data_source_id: string
  name: string
  metric_type: DataQualityMetric
  value: number
  threshold: number
  status: QualityStatus
  trend: TrendDirection
  metadata?: MetricMetadata | string
  measured_at: string
  created_at: string
}

export interface MetricMetadata {
  description?: string
  unit?: string
  formula?: string
  tags?: string[]
  dimensions?: Record<string, any>
  alerts?: {
    enabled: boolean
    thresholds: {
      warning: number
      critical: number
    }
    notifications: string[]
  }
}

export interface MetricHistory {
  id: string
  metric_id: string
  value: number
  status: QualityStatus
  measured_at: string
  created_at: string
}

// Data Quality Summary
export interface DataQualitySummary {
  overall_score: number
  dimensions: {
    completeness: number
    accuracy: number
    consistency: number
    timeliness: number
    validity: number
    uniqueness: number
  }
  trend: TrendDirection
  total_metrics: number
  issues_count: number
  last_updated: string
}

// Activity types
export interface Activity {
  id: string
  organization_id: string
  user_id?: string
  type: 'data_upload' | 'metric_alert' | 'dashboard_created' | 'user_invited' | 'data_source_connected' | 'report_generated'
  title: string
  description: string
  metadata?: Record<string, any>
  severity: 'low' | 'medium' | 'high' | 'critical'
  created_at: string
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T = any> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

// Form data types for creates/updates
export interface CreateOrganizationData {
  name: string
  slug: string
  logo?: string
  primary_color?: string
  secondary_color?: string
  settings?: OrganizationSettings
}

export interface UpdateOrganizationData {
  name?: string
  slug?: string
  logo?: string
  primary_color?: string
  secondary_color?: string
  settings?: OrganizationSettings
}

export interface CreateUserData {
  email: string
  password: string
  name: string
  organization_id: string
  role?: UserRole
}

export interface UpdateUserData {
  email?: string
  name?: string
  avatar?: string
  role?: UserRole
}

export interface CreateDataSourceData {
  organization_id: string
  name: string
  type: DataSourceType
  connection_config: ConnectionConfig
  is_active?: boolean
}

export interface UpdateDataSourceData {
  name?: string
  connection_config?: ConnectionConfig
  is_active?: boolean
}

export interface CreateMetricData {
  organization_id: string
  data_source_id: string
  name: string
  metric_type: DataQualityMetric
  value: number
  threshold: number
  status: QualityStatus
  trend?: TrendDirection
  metadata?: MetricMetadata
}

export interface UpdateMetricData {
  name?: string
  value?: number
  threshold?: number
  status?: QualityStatus
  trend?: TrendDirection
  metadata?: MetricMetadata
}

// Chart data types
export interface ChartDataPoint {
  date: string
  value: number
  label?: string
  category?: string
}

export interface KPIData {
  value: number
  label: string
  trend: {
    direction: TrendDirection
    percentage: number
  }
  comparison?: {
    period: string
    value: number
  }
}