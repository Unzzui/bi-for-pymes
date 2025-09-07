/**
 * PostgreSQL Organization service using direct database connection
 * Uses PG* environment variables for connection
 */

import { query, setCurrentUser, transaction } from './client'
import type { Organization } from '@/types/database'

export interface CreateOrganizationData {
  name: string
  slug: string
  logo?: string
  primary_color?: string
  secondary_color?: string
  settings?: any
  // Campos de onboarding
  company_industry?: string
  company_size?: 'micro' | 'small' | 'medium' | 'large'
  company_description?: string
  company_website?: string
  company_phone?: string
  company_address?: string
  company_city?: string
  company_country?: string
  business_model?: string
  main_revenue_source?: string
  target_metrics?: string[]
  data_sources_info?: any[]
}

export interface UpdateOrganizationData {
  name?: string
  slug?: string
  logo?: string
  primary_color?: string
  secondary_color?: string
  settings?: any
  // Campos de onboarding
  onboarding_completed?: boolean
  onboarding_step?: number
  company_industry?: string
  company_size?: 'micro' | 'small' | 'medium' | 'large'
  company_description?: string
  company_website?: string
  company_phone?: string
  company_address?: string
  company_city?: string
  company_country?: string
  business_model?: string
  main_revenue_source?: string
  target_metrics?: string[]
  data_sources_info?: any[]
}

export class PostgreSQLOrganizationService {
  
  async create(data: CreateOrganizationData, userId?: string): Promise<Organization> {
    try {
      if (userId) {
        await setCurrentUser(userId)
      }
      
      // Check if slug already exists
      const existingOrg = await this.getBySlug(data.slug, userId)
      if (existingOrg) {
        throw new Error('Organization slug already exists')
      }

      const defaultSettings = {
        allowRegistration: true,
        requireEmailVerification: false,
        theme: {
          mode: 'system',
          primaryColor: data.primary_color || '#3b82f6',
          secondaryColor: data.secondary_color || '#64748b',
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

      const result = await query(
        `INSERT INTO organizations (name, slug, logo, primary_color, secondary_color, settings)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING *`,
        [
          data.name,
          data.slug,
          data.logo || null,
          data.primary_color || '#3b82f6',
          data.secondary_color || '#64748b',
          JSON.stringify(data.settings || defaultSettings)
        ]
      )
      
      return result.rows[0] as Organization
    } catch (error) {
      console.error('Error creating organization:', error)
      throw new Error('Failed to create organization')
    }
  }

  async getById(id: string, userId?: string): Promise<Organization | null> {
    try {
      if (userId) {
        await setCurrentUser(userId)
      }
      
      const result = await query(
        'SELECT * FROM organizations WHERE id = $1 LIMIT 1',
        [id]
      )
      
      return result.rows[0] as Organization || null
    } catch (error) {
      console.error('Error fetching organization:', error)
      throw new Error('Failed to fetch organization')
    }
  }

  async getBySlug(slug: string, userId?: string): Promise<Organization | null> {
    try {
      if (userId) {
        await setCurrentUser(userId)
      }
      
      const result = await query(
        'SELECT * FROM organizations WHERE slug = $1 LIMIT 1',
        [slug]
      )
      
      return result.rows[0] as Organization || null
    } catch (error) {
      console.error('Error fetching organization by slug:', error)
      throw new Error('Failed to fetch organization')
    }
  }

  async list(userId?: string): Promise<Organization[]> {
    try {
      if (userId) {
        await setCurrentUser(userId)
      }
      
      const result = await query(
        'SELECT * FROM organizations ORDER BY name ASC'
      )
      
      return result.rows as Organization[]
    } catch (error) {
      console.error('Error listing organizations:', error)
      throw new Error('Failed to list organizations')
    }
  }

  async update(id: string, data: UpdateOrganizationData, userId?: string): Promise<Organization> {
    try {
      if (userId) {
        await setCurrentUser(userId)
      }
      
      // Check if slug already exists (if updating slug)
      if (data.slug) {
        const existingOrg = await this.getBySlug(data.slug, userId)
        if (existingOrg && existingOrg.id !== id) {
          throw new Error('Organization slug already exists')
        }
      }

      const setParts = []
      const values = []
      let paramCount = 1
      
      if (data.name !== undefined) {
        setParts.push(`name = $${paramCount++}`)
        values.push(data.name)
      }
      if (data.slug !== undefined) {
        setParts.push(`slug = $${paramCount++}`)
        values.push(data.slug)
      }
      if (data.logo !== undefined) {
        setParts.push(`logo = $${paramCount++}`)
        values.push(data.logo)
      }
      if (data.primary_color !== undefined) {
        setParts.push(`primary_color = $${paramCount++}`)
        values.push(data.primary_color)
      }
      if (data.secondary_color !== undefined) {
        setParts.push(`secondary_color = $${paramCount++}`)
        values.push(data.secondary_color)
      }
      if (data.settings !== undefined) {
        setParts.push(`settings = $${paramCount++}`)
        values.push(JSON.stringify(data.settings))
      }
      
      if (setParts.length === 0) {
        throw new Error('No data provided for update')
      }
      
      values.push(id)
      
      const result = await query(
        `UPDATE organizations 
         SET ${setParts.join(', ')}, updated_at = NOW()
         WHERE id = $${paramCount}
         RETURNING *`,
        values
      )
      
      if (result.rows.length === 0) {
        throw new Error('Organization not found or access denied')
      }
      
      return result.rows[0] as Organization
    } catch (error) {
      console.error('Error updating organization:', error)
      throw new Error('Failed to update organization')
    }
  }

  async updateSettings(id: string, settings: any, userId?: string): Promise<Organization> {
    try {
      const organization = await this.getById(id, userId)
      if (!organization) {
        throw new Error('Organization not found')
      }

      const currentSettings = typeof organization.settings === 'string' 
        ? JSON.parse(organization.settings) 
        : organization.settings

      const mergedSettings = { ...currentSettings, ...settings }
      
      return await this.update(id, { settings: mergedSettings }, userId)
    } catch (error) {
      console.error('Error updating organization settings:', error)
      throw new Error('Failed to update organization settings')
    }
  }

  async delete(id: string, userId?: string): Promise<boolean> {
    try {
      if (userId) {
        await setCurrentUser(userId)
      }
      
      const result = await query('DELETE FROM organizations WHERE id = $1', [id])
      return result.rowCount! > 0
    } catch (error) {
      console.error('Error deleting organization:', error)
      throw new Error('Failed to delete organization')
    }
  }

  // Get organizations for a specific user (respects RLS)
  async getUserOrganizations(userId: string): Promise<Organization[]> {
    try {
      await setCurrentUser(userId)
      
      const result = await query(`
        SELECT o.* 
        FROM organizations o
        INNER JOIN user_profiles up ON up.organization_id = o.id
        WHERE up.user_id = $1
        ORDER BY o.name ASC
      `, [userId])
      
      return result.rows as Organization[]
    } catch (error) {
      console.error('Error fetching user organizations:', error)
      throw new Error('Failed to fetch user organizations')
    }
  }

  // Check if user has access to organization
  async hasAccess(organizationId: string, userId: string): Promise<boolean> {
    try {
      const result = await query(`
        SELECT 1 
        FROM user_profiles 
        WHERE user_id = $1 AND organization_id = $2
        LIMIT 1
      `, [userId, organizationId])
      
      return result.rows.length > 0
    } catch (error) {
      console.error('Error checking organization access:', error)
      return false
    }
  }

  // Update onboarding information
  async updateOnboarding(id: string, data: Partial<UpdateOrganizationData>, userId?: string): Promise<Organization> {
    try {
      if (userId) {
        await setCurrentUser(userId)
      }

      const setParts = []
      const values = []
      let paramCount = 1

      // Handle onboarding fields
      if (data.onboarding_completed !== undefined) {
        setParts.push(`onboarding_completed = $${paramCount++}`)
        values.push(data.onboarding_completed)
      }

      if (data.onboarding_step !== undefined) {
        setParts.push(`onboarding_step = $${paramCount++}`)
        values.push(data.onboarding_step)
      }

      if (data.company_industry !== undefined) {
        setParts.push(`company_industry = $${paramCount++}`)
        values.push(data.company_industry)
      }

      if (data.company_size !== undefined) {
        setParts.push(`company_size = $${paramCount++}`)
        values.push(data.company_size)
      }

      if (data.company_description !== undefined) {
        setParts.push(`company_description = $${paramCount++}`)
        values.push(data.company_description)
      }

      if (data.company_website !== undefined) {
        setParts.push(`company_website = $${paramCount++}`)
        values.push(data.company_website)
      }

      if (data.company_phone !== undefined) {
        setParts.push(`company_phone = $${paramCount++}`)
        values.push(data.company_phone)
      }

      if (data.company_address !== undefined) {
        setParts.push(`company_address = $${paramCount++}`)
        values.push(data.company_address)
      }

      if (data.company_city !== undefined) {
        setParts.push(`company_city = $${paramCount++}`)
        values.push(data.company_city)
      }

      if (data.company_country !== undefined) {
        setParts.push(`company_country = $${paramCount++}`)
        values.push(data.company_country)
      }

      if (data.business_model !== undefined) {
        setParts.push(`business_model = $${paramCount++}`)
        values.push(data.business_model)
      }

      if (data.main_revenue_source !== undefined) {
        setParts.push(`main_revenue_source = $${paramCount++}`)
        values.push(data.main_revenue_source)
      }

      if (data.target_metrics !== undefined) {
        setParts.push(`target_metrics = $${paramCount++}`)
        values.push(JSON.stringify(data.target_metrics))
      }

      if (data.data_sources_info !== undefined) {
        setParts.push(`data_sources_info = $${paramCount++}`)
        values.push(JSON.stringify(data.data_sources_info))
      }

      if (setParts.length === 0) {
        throw new Error('No onboarding data provided for update')
      }

      values.push(id)

      const result = await query(
        `UPDATE organizations 
         SET ${setParts.join(', ')}, updated_at = NOW()
         WHERE id = $${paramCount}
         RETURNING *`,
        values
      )

      if (result.rows.length === 0) {
        throw new Error('Organization not found or access denied')
      }

      return result.rows[0] as Organization
    } catch (error) {
      console.error('Error updating organization onboarding:', error)
      throw new Error('Failed to update organization onboarding')
    }
  }
}

// Export singleton instance
export const pgOrganizationService = new PostgreSQLOrganizationService()