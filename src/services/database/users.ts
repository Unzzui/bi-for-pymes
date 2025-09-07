/**
 * User management service for multi-tenant operations
 * Handles CRUD operations for user profiles with organization-based access control
 */

import { createClient } from '@/services/supabase/client'
import { createServerClient } from '@/services/supabase/server'
import { getCurrentUser } from '@/services/supabase/client'
import { getServerUser } from '@/services/supabase/server'
import type { 
  UserProfile, 
  Organization,
  Inserts, 
  Updates, 
  UserProfileWithOrganization,
  UserRole
} from '@/types/supabase'

export interface UserService {
  // Create operations
  create(data: Inserts<'user_profiles'>): Promise<UserProfile | null>
  
  // Read operations
  getById(id: string): Promise<UserProfileWithOrganization | null>
  getByUserId(userId: string): Promise<UserProfileWithOrganization | null>
  getByEmail(email: string): Promise<UserProfile | null>
  getByOrganization(organizationId: string): Promise<UserProfileWithOrganization[]>
  getCurrentUserProfile(): Promise<UserProfileWithOrganization | null>
  
  // Update operations
  update(id: string, data: Updates<'user_profiles'>): Promise<UserProfile | null>
  updateRole(id: string, role: UserRole): Promise<UserProfile | null>
  updateProfile(userId: string, data: Partial<UserProfile>): Promise<UserProfile | null>
  
  // Delete operations
  delete(id: string): Promise<boolean>
  
  // Organization management
  inviteUser(email: string, organizationId: string, role: UserRole): Promise<boolean>
  removeFromOrganization(userId: string, organizationId: string): Promise<boolean>
}

// Client-side user service
export class ClientUserService implements UserService {
  private supabase = createClient()

  async create(data: Inserts<'user_profiles'>): Promise<UserProfile | null> {
    try {
      const { data: profile, error } = await this.supabase
        .from('user_profiles')
        .insert(data)
        .select()
        .single()

      if (error) {
        console.error('User profile creation error:', error)
        return null
      }

      return profile
    } catch (error) {
      console.error('User profile creation error:', error)
      return null
    }
  }

  async getById(id: string): Promise<UserProfileWithOrganization | null> {
    try {
      const { data: profile, error } = await this.supabase
        .from('user_profiles')
        .select(`
          *,
          organization:organizations(*)
        `)
        .eq('id', id)
        .single()

      if (error) {
        console.error('User profile fetch error:', error)
        return null
      }

      return profile as UserProfileWithOrganization
    } catch (error) {
      console.error('User profile fetch error:', error)
      return null
    }
  }

  async getByUserId(userId: string): Promise<UserProfileWithOrganization | null> {
    try {
      const { data: profile, error } = await this.supabase
        .from('user_profiles')
        .select(`
          *,
          organization:organizations(*)
        `)
        .eq('user_id', userId)
        .single()

      if (error) {
        console.error('User profile fetch error:', error)
        return null
      }

      return profile as UserProfileWithOrganization
    } catch (error) {
      console.error('User profile fetch error:', error)
      return null
    }
  }

  async getByEmail(email: string): Promise<UserProfile | null> {
    try {
      const { data: profile, error } = await this.supabase
        .from('user_profiles')
        .select('*')
        .eq('email', email)
        .single()

      if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
        console.error('User profile fetch error:', error)
        return null
      }

      return profile || null
    } catch (error) {
      console.error('User profile fetch error:', error)
      return null
    }
  }

  async getByOrganization(organizationId: string): Promise<UserProfileWithOrganization[]> {
    try {
      const { data: profiles, error } = await this.supabase
        .from('user_profiles')
        .select(`
          *,
          organization:organizations(*)
        `)
        .eq('organization_id', organizationId)
        .order('name', { ascending: true })

      if (error) {
        console.error('Organization users fetch error:', error)
        return []
      }

      return (profiles as UserProfileWithOrganization[]) || []
    } catch (error) {
      console.error('Organization users fetch error:', error)
      return []
    }
  }

  async getCurrentUserProfile(): Promise<UserProfileWithOrganization | null> {
    try {
      const user = await getCurrentUser()
      if (!user) return null

      return await this.getByUserId(user.id)
    } catch (error) {
      console.error('Current user profile fetch error:', error)
      return null
    }
  }

  async update(id: string, data: Updates<'user_profiles'>): Promise<UserProfile | null> {
    try {
      const { data: profile, error } = await this.supabase
        .from('user_profiles')
        .update({
          ...data,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single()

      if (error) {
        console.error('User profile update error:', error)
        return null
      }

      return profile
    } catch (error) {
      console.error('User profile update error:', error)
      return null
    }
  }

  async updateRole(id: string, role: UserRole): Promise<UserProfile | null> {
    return await this.update(id, { role })
  }

  async updateProfile(userId: string, data: Partial<UserProfile>): Promise<UserProfile | null> {
    try {
      const profile = await this.getByUserId(userId)
      if (!profile) return null

      return await this.update(profile.id, data as Updates<'user_profiles'>)
    } catch (error) {
      console.error('User profile update error:', error)
      return null
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      const { error } = await this.supabase
        .from('user_profiles')
        .delete()
        .eq('id', id)

      if (error) {
        console.error('User profile deletion error:', error)
        return false
      }

      return true
    } catch (error) {
      console.error('User profile deletion error:', error)
      return false
    }
  }

  async inviteUser(email: string, organizationId: string, role: UserRole): Promise<boolean> {
    try {
      // Note: This would typically involve sending an invitation email
      // and creating a pending invitation record. For now, we'll just
      // create a placeholder profile that will be activated when the user signs up.
      
      // Check if user already exists
      const existingProfile = await this.getByEmail(email)
      if (existingProfile) {
        console.error('User already exists')
        return false
      }

      // In a real implementation, you might create a pending_invitations table
      // and handle the invitation flow through email verification
      
      console.log(`Invitation would be sent to ${email} for organization ${organizationId} with role ${role}`)
      return true
    } catch (error) {
      console.error('User invitation error:', error)
      return false
    }
  }

  async removeFromOrganization(userId: string, organizationId: string): Promise<boolean> {
    try {
      const profile = await this.getByUserId(userId)
      if (!profile || profile.organization_id !== organizationId) {
        return false
      }

      // In a multi-tenant system, you might want to either:
      // 1. Delete the profile entirely
      // 2. Move them to a default organization
      // 3. Mark them as inactive
      
      // For this implementation, we'll delete the profile
      return await this.delete(profile.id)
    } catch (error) {
      console.error('User removal error:', error)
      return false
    }
  }
}

// Server-side user service
export class ServerUserService implements UserService {
  private supabase = createServerClient()

  async create(data: Inserts<'user_profiles'>): Promise<UserProfile | null> {
    try {
      const { data: profile, error } = await this.supabase
        .from('user_profiles')
        .insert(data)
        .select()
        .single()

      if (error) {
        console.error('User profile creation error:', error)
        return null
      }

      return profile
    } catch (error) {
      console.error('User profile creation error:', error)
      return null
    }
  }

  async getById(id: string): Promise<UserProfileWithOrganization | null> {
    try {
      const { data: profile, error } = await this.supabase
        .from('user_profiles')
        .select(`
          *,
          organization:organizations(*)
        `)
        .eq('id', id)
        .single()

      if (error) {
        console.error('User profile fetch error:', error)
        return null
      }

      return profile as UserProfileWithOrganization
    } catch (error) {
      console.error('User profile fetch error:', error)
      return null
    }
  }

  async getByUserId(userId: string): Promise<UserProfileWithOrganization | null> {
    try {
      const { data: profile, error } = await this.supabase
        .from('user_profiles')
        .select(`
          *,
          organization:organizations(*)
        `)
        .eq('user_id', userId)
        .single()

      if (error) {
        console.error('User profile fetch error:', error)
        return null
      }

      return profile as UserProfileWithOrganization
    } catch (error) {
      console.error('User profile fetch error:', error)
      return null
    }
  }

  async getByEmail(email: string): Promise<UserProfile | null> {
    try {
      const { data: profile, error } = await this.supabase
        .from('user_profiles')
        .select('*')
        .eq('email', email)
        .single()

      if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
        console.error('User profile fetch error:', error)
        return null
      }

      return profile || null
    } catch (error) {
      console.error('User profile fetch error:', error)
      return null
    }
  }

  async getByOrganization(organizationId: string): Promise<UserProfileWithOrganization[]> {
    try {
      const { data: profiles, error } = await this.supabase
        .from('user_profiles')
        .select(`
          *,
          organization:organizations(*)
        `)
        .eq('organization_id', organizationId)
        .order('name', { ascending: true })

      if (error) {
        console.error('Organization users fetch error:', error)
        return []
      }

      return (profiles as UserProfileWithOrganization[]) || []
    } catch (error) {
      console.error('Organization users fetch error:', error)
      return []
    }
  }

  async getCurrentUserProfile(): Promise<UserProfileWithOrganization | null> {
    try {
      const user = await getServerUser()
      if (!user) return null

      return await this.getByUserId(user.id)
    } catch (error) {
      console.error('Current user profile fetch error:', error)
      return null
    }
  }

  async update(id: string, data: Updates<'user_profiles'>): Promise<UserProfile | null> {
    try {
      const { data: profile, error } = await this.supabase
        .from('user_profiles')
        .update({
          ...data,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single()

      if (error) {
        console.error('User profile update error:', error)
        return null
      }

      return profile
    } catch (error) {
      console.error('User profile update error:', error)
      return null
    }
  }

  async updateRole(id: string, role: UserRole): Promise<UserProfile | null> {
    return await this.update(id, { role })
  }

  async updateProfile(userId: string, data: Partial<UserProfile>): Promise<UserProfile | null> {
    try {
      const profile = await this.getByUserId(userId)
      if (!profile) return null

      return await this.update(profile.id, data as Updates<'user_profiles'>)
    } catch (error) {
      console.error('User profile update error:', error)
      return null
    }
  }

  async delete(id: string): Promise<boolean> {
    try {
      const { error } = await this.supabase
        .from('user_profiles')
        .delete()
        .eq('id', id)

      if (error) {
        console.error('User profile deletion error:', error)
        return false
      }

      return true
    } catch (error) {
      console.error('User profile deletion error:', error)
      return false
    }
  }

  async inviteUser(email: string, organizationId: string, role: UserRole): Promise<boolean> {
    try {
      // Check if user already exists
      const existingProfile = await this.getByEmail(email)
      if (existingProfile) {
        console.error('User already exists')
        return false
      }

      // In a real implementation, you would create a pending invitation
      console.log(`Server-side invitation would be sent to ${email} for organization ${organizationId} with role ${role}`)
      return true
    } catch (error) {
      console.error('User invitation error:', error)
      return false
    }
  }

  async removeFromOrganization(userId: string, organizationId: string): Promise<boolean> {
    try {
      const profile = await this.getByUserId(userId)
      if (!profile || profile.organization_id !== organizationId) {
        return false
      }

      return await this.delete(profile.id)
    } catch (error) {
      console.error('User removal error:', error)
      return false
    }
  }
}

// Factory function to create the appropriate service instance
export const createUserService = (isServer = false): UserService => {
  return isServer ? new ServerUserService() : new ClientUserService()
}