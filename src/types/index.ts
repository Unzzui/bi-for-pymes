/**
 * Core application types
 */

// User types
export interface User {
  id: string
  email: string
  name: string
  avatar?: string
  role: UserRole
  organizationId: string
  createdAt: string
  updatedAt: string
}

export type UserRole = 'admin' | 'manager' | 'analyst' | 'viewer'

// Organization/White-label types
export interface Organization {
  id: string
  name: string
  slug: string
  logo?: string
  primaryColor: string
  secondaryColor: string
  settings: OrganizationSettings
  createdAt: string
  updatedAt: string
}

export interface OrganizationSettings {
  allowRegistration: boolean
  requireEmailVerification: boolean
  theme: ThemeConfig
  features: FeatureFlags
}

export interface ThemeConfig {
  mode: 'light' | 'dark' | 'system'
  primaryColor: string
  secondaryColor: string
  fontFamily: string
}

export interface FeatureFlags {
  dashboard: boolean
  reports: boolean
  dataQuality: boolean
  userManagement: boolean
  apiAccess: boolean
}

// Data Quality types
export interface DataQualityScore {
  metric: DataQualityMetric
  value: number
  threshold: number
  status: QualityStatus
  trend: TrendDirection
  lastUpdated: string
}

export type DataQualityMetric = 
  | 'completeness'
  | 'accuracy' 
  | 'consistency'
  | 'timeliness'
  | 'validity'
  | 'uniqueness'

export type QualityStatus = 'excellent' | 'good' | 'fair' | 'poor' | 'critical'
export type TrendDirection = 'up' | 'down' | 'stable'

// Dashboard types
export interface DashboardWidget {
  id: string
  type: WidgetType
  title: string
  description?: string
  data: unknown
  position: WidgetPosition
  size: WidgetSize
  config: WidgetConfig
}

export type WidgetType = 
  | 'metric-card'
  | 'line-chart'
  | 'bar-chart'
  | 'pie-chart'
  | 'table'
  | 'progress-bar'
  | 'gauge'

export interface WidgetPosition {
  x: number
  y: number
}

export interface WidgetSize {
  width: number
  height: number
}

export interface WidgetConfig {
  refreshInterval?: number
  showLegend?: boolean
  showTooltip?: boolean
  colors?: string[]
  [key: string]: unknown
}

// API types
export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginationParams {
  page: number
  limit: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

// Form types
export interface FormError {
  field: string
  message: string
}

export interface FormState<T> {
  data: T
  errors: FormError[]
  isSubmitting: boolean
  isValid: boolean
}