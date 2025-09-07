/**
 * Organization service for multi-tenant operations
 * Handles CRUD operations for organizations with proper access control
 */

import { createClient } from '@/services/supabase/client'
import { createServerClient } from '@/services/supabase/server'
import type { Organization, Inserts, Updates } from '@/types/supabase'

export interface OrganizationService {
  // Create operations
  create(data: Inserts<'organizations'>): Promise<Organization | null>
  
  // Read operations
  getById(id: string): Promise<Organization | null>
  getBySlug(slug: string): Promise<Organization | null>
  list(): Promise<Organization[]>
  
  // Update operations
  update(id: string, data: Updates<'organizations'>): Promise<Organization | null>
  updateSettings(id: string, settings: any): Promise<Organization | null>
  
  // Delete operations
  delete(id: string): Promise<boolean>
}

// Client-side organization service
export class ClientOrganizationService implements OrganizationService {
  private supabase = createClient()

  async create(data: Inserts<'organizations'>): Promise<Organization | null> {
    try {
      // Ensure slug is unique
      const existingOrg = await this.getBySlug(data.slug)
      if (existingOrg) {
        throw new Error('Organization slug already exists')
      }

      const { data: organization, error } = await this.supabase
        .from('organizations')
        .insert({
          ...data,
          settings: data.settings || {
            allowRegistration: true,
            requireEmailVerification: false,
            theme: {
              mode: 'system',
              primaryColor: '#3b82f6',
              secondaryColor: '#64748b',
              fontFamily: 'Inter, sans-serif'
            },
            features: {
              dashboard: true,
              reports: true,
              dataQuality: true,
              userManagement: true,
              apiAccess: false
            }
          }
        })
        .select()
        .single()

      if (error) {
        console.error('Organization creation error:', error)
        return null
      }

      return organization
    } catch (error) {
      console.error('Organization creation error:', error)
      return null
    }
  }

  async getById(id: string): Promise<Organization | null> {
    try {
      const { data: organization, error } = await this.supabase
        .from('organizations')
        .select('*')
        .eq('id', id)
        .single()

      if (error) {
        console.error('Organization fetch error:', error)
        return null
      }

      return organization
    } catch (error) {
      console.error('Organization fetch error:', error)
      return null
    }
  }

  async getBySlug(slug: string): Promise<Organization | null> {
    try {
      const { data: organization, error } = await this.supabase
        .from('organizations')
        .select('*')
        .eq('slug', slug)
        .single()

      if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
        console.error('Organization fetch error:', error)
        return null
      }

      return organization || null
    } catch (error) {
      console.error('Organization fetch error:', error)
      return null
    }
  }

  async list(): Promise<Organization[]> {
    try {
      const { data: organizations, error } = await this.supabase
        .from('organizations')
        .select('*')
        .order('name', { ascending: true })

      if (error) {
        console.error('Organizations list error:', error)
        return []
      }

      return organizations || []
    } catch (error) {
      console.error('Organizations list error:', error)
      return []
    }
  }

  async update(id: string, data: Updates<'organizations'>): Promise<Organization | null> {
    try {
      // If updating slug, check uniqueness
      if (data.slug) {
        const existingOrg = await this.getBySlug(data.slug)
        if (existingOrg && existingOrg.id !== id) {
          throw new Error('Organization slug already exists')
        }
      }

      const { data: organization, error } = await this.supabase
        .from('organizations')
        .update({
          ...data,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single()

      if (error) {
        console.error('Organization update error:', error)
        return null
      }

      return organization
    } catch (error) {
      console.error('Organization update error:', error)
      return null
    }
  }

  async updateSettings(id: string, settings: any): Promise<Organization | null> {
    try {
      const organization = await this.getById(id)
      if (!organization) return null

      const currentSettings = organization.settings as any
      const mergedSettings = { ...currentSettings, ...settings }

      return await this.update(id, { settings: mergedSettings })
    } catch (error) {
      console.error('Organization settings update error:', error)
      return null
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      const { error } = await this.supabase
        .from('organizations')
        .delete()
        .eq('id', id)

      if (error) {
        console.error('Organization deletion error:', error)
        return false
      }

      return true
    } catch (error) {
      console.error('Organization deletion error:', error)
      return false
    }
  }
}

// Server-side organization service
export class ServerOrganizationService implements OrganizationService {
  private supabase = createServerClient()

  async create(data: Inserts<'organizations'>): Promise<Organization | null> {
    try {
      // Ensure slug is unique
      const existingOrg = await this.getBySlug(data.slug)
      if (existingOrg) {
        throw new Error('Organization slug already exists')
      }

      const { data: organization, error } = await this.supabase
        .from('organizations')
        .insert({
          ...data,
          settings: data.settings || {
            allowRegistration: true,
            requireEmailVerification: false,
            theme: {
              mode: 'system',
              primaryColor: '#3b82f6',
              secondaryColor: '#64748b',
              fontFamily: 'Inter, sans-serif'
            },
            features: {
              dashboard: true,
              reports: true,
              dataQuality: true,
              userManagement: true,
              apiAccess: false
            }
          }
        })
        .select()
        .single()

      if (error) {
        console.error('Organization creation error:', error)
        return null
      }

      return organization
    } catch (error) {
      console.error('Organization creation error:', error)
      return null
    }
  }

  async getById(id: string): Promise<Organization | null> {
    try {
      const { data: organization, error } = await this.supabase
        .from('organizations')
        .select('*')
        .eq('id', id)
        .single()

      if (error) {
        console.error('Organization fetch error:', error)
        return null
      }

      return organization
    } catch (error) {
      console.error('Organization fetch error:', error)
      return null
    }
  }

  async getBySlug(slug: string): Promise<Organization | null> {
    try {
      const { data: organization, error } = await this.supabase
        .from('organizations')
        .select('*')
        .eq('slug', slug)
        .single()

      if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
        console.error('Organization fetch error:', error)
        return null
      }

      return organization || null
    } catch (error) {
      console.error('Organization fetch error:', error)
      return null
    }
  }

  async list(): Promise<Organization[]> {
    try {
      const { data: organizations, error } = await this.supabase
        .from('organizations')
        .select('*')
        .order('name', { ascending: true })

      if (error) {
        console.error('Organizations list error:', error)
        return []
      }

      return organizations || []
    } catch (error) {
      console.error('Organizations list error:', error)
      return []
    }
  }

  async update(id: string, data: Updates<'organizations'>): Promise<Organization | null> {
    try {
      // If updating slug, check uniqueness
      if (data.slug) {
        const existingOrg = await this.getBySlug(data.slug)
        if (existingOrg && existingOrg.id !== id) {
          throw new Error('Organization slug already exists')
        }
      }

      const { data: organization, error } = await this.supabase
        .from('organizations')
        .update({
          ...data,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single()

      if (error) {
        console.error('Organization update error:', error)
        return null
      }

      return organization
    } catch (error) {
      console.error('Organization update error:', error)
      return null
    }
  }

  async updateSettings(id: string, settings: any): Promise<Organization | null> {
    try {
      const organization = await this.getById(id)
      if (!organization) return null

      const currentSettings = organization.settings as any
      const mergedSettings = { ...currentSettings, ...settings }

      return await this.update(id, { settings: mergedSettings })
    } catch (error) {
      console.error('Organization settings update error:', error)
      return null
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      const { error } = await this.supabase
        .from('organizations')
        .delete()
        .eq('id', id)

      if (error) {
        console.error('Organization deletion error:', error)
        return false
      }

      return true
    } catch (error) {
      console.error('Organization deletion error:', error)
      return false
    }
  }
}

// Factory function to create the appropriate service instance
export const createOrganizationService = (isServer = false): OrganizationService => {
  return isServer ? new ServerOrganizationService() : new ClientOrganizationService()
}