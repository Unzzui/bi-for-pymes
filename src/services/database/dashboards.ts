/**
 * Dashboard service for multi-tenant operations
 * Handles CRUD operations for dashboards with organization-based access control
 */

import { createClient } from '@/services/supabase/client'
import { createServerClient } from '@/services/supabase/server'
import { getCurrentUser } from '@/services/supabase/client'
import { getServerUser } from '@/services/supabase/server'
import type { Dashboard, Inserts, Updates, DashboardWithCreator } from '@/types/supabase'

export interface DashboardService {
  // Create operations
  create(data: Omit<Inserts<'dashboards'>, 'created_by'>): Promise<Dashboard | null>
  
  // Read operations
  getById(id: string): Promise<DashboardWithCreator | null>
  getByOrganization(organizationId: string): Promise<DashboardWithCreator[]>
  getUserDashboards(): Promise<DashboardWithCreator[]>
  getPublicDashboards(organizationId: string): Promise<Dashboard[]>
  
  // Update operations
  update(id: string, data: Updates<'dashboards'>): Promise<Dashboard | null>
  updateConfig(id: string, config: any): Promise<Dashboard | null>
  togglePublic(id: string, isPublic: boolean): Promise<Dashboard | null>
  
  // Delete operations
  delete(id: string): Promise<boolean>
}

// Client-side dashboard service
export class ClientDashboardService implements DashboardService {
  private supabase = createClient()

  async create(data: Omit<Inserts<'dashboards'>, 'created_by'>): Promise<Dashboard | null> {
    try {
      const user = await getCurrentUser()
      if (!user) {
        throw new Error('User not authenticated')
      }

      const { data: dashboard, error } = await this.supabase
        .from('dashboards')
        .insert({
          ...data,
          created_by: user.id,
          config: data.config || {}
        })
        .select()
        .single()

      if (error) {
        console.error('Dashboard creation error:', error)
        return null
      }

      return dashboard
    } catch (error) {
      console.error('Dashboard creation error:', error)
      return null
    }
  }

  async getById(id: string): Promise<DashboardWithCreator | null> {
    try {
      const { data: dashboard, error } = await this.supabase
        .from('dashboards')
        .select(`
          *,
          creator:user_profiles!dashboards_created_by_fkey(
            id,
            name,
            email,
            avatar
          )
        `)
        .eq('id', id)
        .single()

      if (error) {
        console.error('Dashboard fetch error:', error)
        return null
      }

      return dashboard as DashboardWithCreator
    } catch (error) {
      console.error('Dashboard fetch error:', error)
      return null
    }
  }

  async getByOrganization(organizationId: string): Promise<DashboardWithCreator[]> {
    try {
      const { data: dashboards, error } = await this.supabase
        .from('dashboards')
        .select(`
          *,
          creator:user_profiles!dashboards_created_by_fkey(
            id,
            name,
            email,
            avatar
          )
        `)
        .eq('organization_id', organizationId)
        .order('updated_at', { ascending: false })

      if (error) {
        console.error('Dashboards fetch error:', error)
        return []
      }

      return (dashboards as DashboardWithCreator[]) || []
    } catch (error) {
      console.error('Dashboards fetch error:', error)
      return []
    }
  }

  async getUserDashboards(): Promise<DashboardWithCreator[]> {
    try {
      const user = await getCurrentUser()
      if (!user) return []

      const { data: dashboards, error } = await this.supabase
        .from('dashboards')
        .select(`
          *,
          creator:user_profiles!dashboards_created_by_fkey(
            id,
            name,
            email,
            avatar
          )
        `)
        .eq('created_by', user.id)
        .order('updated_at', { ascending: false })

      if (error) {
        console.error('User dashboards fetch error:', error)
        return []
      }

      return (dashboards as DashboardWithCreator[]) || []
    } catch (error) {
      console.error('User dashboards fetch error:', error)
      return []
    }
  }

  async getPublicDashboards(organizationId: string): Promise<Dashboard[]> {
    try {
      const { data: dashboards, error } = await this.supabase
        .from('dashboards')
        .select('*')
        .eq('organization_id', organizationId)
        .eq('is_public', true)
        .order('updated_at', { ascending: false })

      if (error) {
        console.error('Public dashboards fetch error:', error)
        return []
      }

      return dashboards || []
    } catch (error) {
      console.error('Public dashboards fetch error:', error)
      return []
    }
  }

  async update(id: string, data: Updates<'dashboards'>): Promise<Dashboard | null> {
    try {
      const { data: dashboard, error } = await this.supabase
        .from('dashboards')
        .update({
          ...data,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single()

      if (error) {
        console.error('Dashboard update error:', error)
        return null
      }

      return dashboard
    } catch (error) {
      console.error('Dashboard update error:', error)
      return null
    }
  }

  async updateConfig(id: string, config: any): Promise<Dashboard | null> {
    try {
      const dashboard = await this.getById(id)
      if (!dashboard) return null

      const currentConfig = dashboard.config as any
      const mergedConfig = { ...currentConfig, ...config }

      return await this.update(id, { config: mergedConfig })
    } catch (error) {
      console.error('Dashboard config update error:', error)
      return null
    }
  }

  async togglePublic(id: string, isPublic: boolean): Promise<Dashboard | null> {
    return await this.update(id, { is_public: isPublic })
  }

  async delete(id: string): Promise<boolean> {
    try {
      const { error } = await this.supabase
        .from('dashboards')
        .delete()
        .eq('id', id)

      if (error) {
        console.error('Dashboard deletion error:', error)
        return false
      }

      return true
    } catch (error) {
      console.error('Dashboard deletion error:', error)
      return false
    }
  }
}

// Server-side dashboard service
export class ServerDashboardService implements DashboardService {
  private supabase = createServerClient()

  async create(data: Omit<Inserts<'dashboards'>, 'created_by'>): Promise<Dashboard | null> {
    try {
      const user = await getServerUser()
      if (!user) {
        throw new Error('User not authenticated')
      }

      const { data: dashboard, error } = await this.supabase
        .from('dashboards')
        .insert({
          ...data,
          created_by: user.id,
          config: data.config || {}
        })
        .select()
        .single()

      if (error) {
        console.error('Dashboard creation error:', error)
        return null
      }

      return dashboard
    } catch (error) {
      console.error('Dashboard creation error:', error)
      return null
    }
  }

  async getById(id: string): Promise<DashboardWithCreator | null> {
    try {
      const { data: dashboard, error } = await this.supabase
        .from('dashboards')
        .select(`
          *,
          creator:user_profiles!dashboards_created_by_fkey(
            id,
            name,
            email,
            avatar
          )
        `)
        .eq('id', id)
        .single()

      if (error) {
        console.error('Dashboard fetch error:', error)
        return null
      }

      return dashboard as DashboardWithCreator
    } catch (error) {
      console.error('Dashboard fetch error:', error)
      return null
    }
  }

  async getByOrganization(organizationId: string): Promise<DashboardWithCreator[]> {
    try {
      const { data: dashboards, error } = await this.supabase
        .from('dashboards')
        .select(`
          *,
          creator:user_profiles!dashboards_created_by_fkey(
            id,
            name,
            email,
            avatar
          )
        `)
        .eq('organization_id', organizationId)
        .order('updated_at', { ascending: false })

      if (error) {
        console.error('Dashboards fetch error:', error)
        return []
      }

      return (dashboards as DashboardWithCreator[]) || []
    } catch (error) {
      console.error('Dashboards fetch error:', error)
      return []
    }
  }

  async getUserDashboards(): Promise<DashboardWithCreator[]> {
    try {
      const user = await getServerUser()
      if (!user) return []

      const { data: dashboards, error } = await this.supabase
        .from('dashboards')
        .select(`
          *,
          creator:user_profiles!dashboards_created_by_fkey(
            id,
            name,
            email,
            avatar
          )
        `)
        .eq('created_by', user.id)
        .order('updated_at', { ascending: false })

      if (error) {
        console.error('User dashboards fetch error:', error)
        return []
      }

      return (dashboards as DashboardWithCreator[]) || []
    } catch (error) {
      console.error('User dashboards fetch error:', error)
      return []
    }
  }

  async getPublicDashboards(organizationId: string): Promise<Dashboard[]> {
    try {
      const { data: dashboards, error } = await this.supabase
        .from('dashboards')
        .select('*')
        .eq('organization_id', organizationId)
        .eq('is_public', true)
        .order('updated_at', { ascending: false })

      if (error) {
        console.error('Public dashboards fetch error:', error)
        return []
      }

      return dashboards || []
    } catch (error) {
      console.error('Public dashboards fetch error:', error)
      return []
    }
  }

  async update(id: string, data: Updates<'dashboards'>): Promise<Dashboard | null> {
    try {
      const { data: dashboard, error } = await this.supabase
        .from('dashboards')
        .update({
          ...data,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single()

      if (error) {
        console.error('Dashboard update error:', error)
        return null
      }

      return dashboard
    } catch (error) {
      console.error('Dashboard update error:', error)
      return null
    }
  }

  async updateConfig(id: string, config: any): Promise<Dashboard | null> {
    try {
      const dashboard = await this.getById(id)
      if (!dashboard) return null

      const currentConfig = dashboard.config as any
      const mergedConfig = { ...currentConfig, ...config }

      return await this.update(id, { config: mergedConfig })
    } catch (error) {
      console.error('Dashboard config update error:', error)
      return null
    }
  }

  async togglePublic(id: string, isPublic: boolean): Promise<Dashboard | null> {
    return await this.update(id, { is_public: isPublic })
  }

  async delete(id: string): Promise<boolean> {
    try {
      const { error } = await this.supabase
        .from('dashboards')
        .delete()
        .eq('id', id)

      if (error) {
        console.error('Dashboard deletion error:', error)
        return false
      }

      return true
    } catch (error) {
      console.error('Dashboard deletion error:', error)
      return false
    }
  }
}

// Factory function to create the appropriate service instance
export const createDashboardService = (isServer = false): DashboardService => {
  return isServer ? new ServerDashboardService() : new ClientDashboardService()
}