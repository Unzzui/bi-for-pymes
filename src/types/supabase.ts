/**
 * Supabase database type definitions
 * Generated and maintained to match the database schema
 */

export interface Database {
  public: {
    Tables: {
      organizations: {
        Row: {
          id: string
          name: string
          slug: string
          logo: string | null
          primary_color: string
          secondary_color: string
          settings: Json
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          logo?: string | null
          primary_color?: string
          secondary_color?: string
          settings?: Json
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          logo?: string | null
          primary_color?: string
          secondary_color?: string
          settings?: Json
          created_at?: string
          updated_at?: string
        }
      }
      user_profiles: {
        Row: {
          id: string
          user_id: string
          organization_id: string
          email: string
          name: string
          avatar: string | null
          role: Database['public']['Enums']['user_role']
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          organization_id: string
          email: string
          name: string
          avatar?: string | null
          role?: Database['public']['Enums']['user_role']
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          organization_id?: string
          email?: string
          name?: string
          avatar?: string | null
          role?: Database['public']['Enums']['user_role']
          created_at?: string
          updated_at?: string
        }
      }
      dashboards: {
        Row: {
          id: string
          organization_id: string
          name: string
          description: string | null
          config: Json
          is_public: boolean
          created_by: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          name: string
          description?: string | null
          config?: Json
          is_public?: boolean
          created_by: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          name?: string
          description?: string | null
          config?: Json
          is_public?: boolean
          created_by?: string
          created_at?: string
          updated_at?: string
        }
      }
      data_sources: {
        Row: {
          id: string
          organization_id: string
          name: string
          type: Database['public']['Enums']['data_source_type']
          connection_config: Json
          is_active: boolean
          last_sync: string | null
          created_by: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          name: string
          type: Database['public']['Enums']['data_source_type']
          connection_config: Json
          is_active?: boolean
          last_sync?: string | null
          created_by: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          name?: string
          type?: Database['public']['Enums']['data_source_type']
          connection_config?: Json
          is_active?: boolean
          last_sync?: string | null
          created_by?: string
          created_at?: string
          updated_at?: string
        }
      }
      metrics: {
        Row: {
          id: string
          organization_id: string
          data_source_id: string
          name: string
          metric_type: Database['public']['Enums']['data_quality_metric']
          value: number
          threshold: number
          status: Database['public']['Enums']['quality_status']
          trend: Database['public']['Enums']['trend_direction']
          metadata: Json | null
          measured_at: string
          created_at: string
        }
        Insert: {
          id?: string
          organization_id: string
          data_source_id: string
          name: string
          metric_type: Database['public']['Enums']['data_quality_metric']
          value: number
          threshold: number
          status: Database['public']['Enums']['quality_status']
          trend: Database['public']['Enums']['trend_direction']
          metadata?: Json | null
          measured_at?: string
          created_at?: string
        }
        Update: {
          id?: string
          organization_id?: string
          data_source_id?: string
          name?: string
          metric_type?: Database['public']['Enums']['data_quality_metric']
          value?: number
          threshold?: number
          status?: Database['public']['Enums']['quality_status']
          trend?: Database['public']['Enums']['trend_direction']
          metadata?: Json | null
          measured_at?: string
          created_at?: string
        }
      }
      metric_history: {
        Row: {
          id: string
          metric_id: string
          value: number
          status: Database['public']['Enums']['quality_status']
          measured_at: string
          created_at: string
        }
        Insert: {
          id?: string
          metric_id: string
          value: number
          status: Database['public']['Enums']['quality_status']
          measured_at?: string
          created_at?: string
        }
        Update: {
          id?: string
          metric_id?: string
          value?: number
          status?: Database['public']['Enums']['quality_status']
          measured_at?: string
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      user_role: 'admin' | 'manager' | 'analyst' | 'viewer'
      data_source_type: 'postgresql' | 'mysql' | 'mongodb' | 'snowflake' | 'bigquery' | 'redshift' | 'api' | 'csv'
      data_quality_metric: 'completeness' | 'accuracy' | 'consistency' | 'timeliness' | 'validity' | 'uniqueness'
      quality_status: 'excellent' | 'good' | 'fair' | 'poor' | 'critical'
      trend_direction: 'up' | 'down' | 'stable'
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

// Helper types for easier usage
export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
export type Inserts<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert']
export type Updates<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Update']
export type Enums<T extends keyof Database['public']['Enums']> = Database['public']['Enums'][T]

// Specific table types
export type Organization = Tables<'organizations'>
export type UserProfile = Tables<'user_profiles'>
export type Dashboard = Tables<'dashboards'>
export type DataSource = Tables<'data_sources'>
export type Metric = Tables<'metrics'>
export type MetricHistory = Tables<'metric_history'>

// Enum types
export type UserRole = Enums<'user_role'>
export type DataSourceType = Enums<'data_source_type'>
export type DataQualityMetric = Enums<'data_quality_metric'>
export type QualityStatus = Enums<'quality_status'>
export type TrendDirection = Enums<'trend_direction'>

// Utility type for JSON columns
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

// Extended types with relationships
export type UserProfileWithOrganization = UserProfile & {
  organization: Organization
}

export type DashboardWithCreator = Dashboard & {
  creator: UserProfile
}

export type MetricWithSource = Metric & {
  data_source: DataSource
}

export type MetricWithHistory = Metric & {
  history: MetricHistory[]
}