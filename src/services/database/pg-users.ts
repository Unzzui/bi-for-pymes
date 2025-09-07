/**
 * PostgreSQL User service using direct database connection
 * Uses PG* environment variables for connection
 */

import { query, setCurrentUser, transaction } from './client'
import type { UserProfile } from '@/types/database'
import bcrypt from 'bcrypt'

export interface CreateUserData {
  email: string
  password: string
  name: string
  organization_id: string
  role?: 'admin' | 'manager' | 'analyst' | 'viewer'
}

export interface UpdateUserData {
  email?: string
  name?: string
  avatar?: string
  role?: 'admin' | 'manager' | 'analyst' | 'viewer'
}

export interface User {
  id: string
  email: string
  encrypted_password?: string
  email_confirmed_at?: string
  created_at: string
  updated_at: string
}

export class PostgreSQLUserService {
  
  async createUser(data: CreateUserData, creatorUserId?: string): Promise<{ user: User; profile: UserProfile }> {
    try {
      return await transaction(async (client) => {
        if (creatorUserId) {
          await setCurrentUser(creatorUserId, client)
        }
        
        // Hash password
        const saltRounds = 12
        const hashedPassword = await bcrypt.hash(data.password, saltRounds)
        
        // Create user in auth.users table
        const userResult = await client.query(
          `INSERT INTO users (email, encrypted_password, email_confirmed_at)
           VALUES ($1, $2, $3)
           RETURNING *`,
          [data.email.toLowerCase(), hashedPassword, new Date().toISOString()]
        )
        
        const user = userResult.rows[0] as User
        
        // Create user profile
        const profileResult = await client.query(
          `INSERT INTO user_profiles (user_id, organization_id, email, name, role)
           VALUES ($1, $2, $3, $4, $5)
           RETURNING *`,
          [user.id, data.organization_id, data.email.toLowerCase(), data.name, data.role || 'viewer']
        )
        
        const profile = profileResult.rows[0] as UserProfile
        
        return { user, profile }
      })
    } catch (error) {
      console.error('Error creating user:', error)
      if (error instanceof Error && error.message.includes('duplicate key')) {
        throw new Error('Email already exists')
      }
      throw new Error('Failed to create user')
    }
  }

  async getUserById(id: string, currentUserId?: string): Promise<User | null> {
    try {
      if (currentUserId) {
        await setCurrentUser(currentUserId)
      }
      
      const result = await query(
        'SELECT id, email, email_confirmed_at, created_at, updated_at FROM users WHERE id = $1 LIMIT 1',
        [id]
      )
      
      return result.rows[0] as User || null
    } catch (error) {
      console.error('Error fetching user:', error)
      throw new Error('Failed to fetch user')
    }
  }

  async getUserByEmail(email: string): Promise<User | null> {
    try {
      const result = await query(
        'SELECT * FROM users WHERE email = $1 LIMIT 1',
        [email.toLowerCase()]
      )
      
      return result.rows[0] as User || null
    } catch (error) {
      console.error('Error fetching user by email:', error)
      throw new Error('Failed to fetch user')
    }
  }

  async getUserProfile(userId: string, currentUserId?: string): Promise<UserProfile | null> {
    try {
      if (currentUserId) {
        await setCurrentUser(currentUserId)
      }
      
      const result = await query(
        `SELECT up.*, o.name as organization_name, o.slug as organization_slug
         FROM user_profiles up
         INNER JOIN organizations o ON o.id = up.organization_id
         WHERE up.user_id = $1
         LIMIT 1`,
        [userId]
      )
      
      return result.rows[0] as UserProfile || null
    } catch (error) {
      console.error('Error fetching user profile:', error)
      throw new Error('Failed to fetch user profile')
    }
  }

  async updateProfile(userId: string, data: UpdateUserData, currentUserId?: string): Promise<UserProfile> {
    try {
      if (currentUserId) {
        await setCurrentUser(currentUserId)
      }
      
      const setParts = []
      const values = []
      let paramCount = 1
      
      if (data.email !== undefined) {
        setParts.push(`email = $${paramCount++}`)
        values.push(data.email.toLowerCase())
      }
      if (data.name !== undefined) {
        setParts.push(`name = $${paramCount++}`)
        values.push(data.name)
      }
      if (data.avatar !== undefined) {
        setParts.push(`avatar = $${paramCount++}`)
        values.push(data.avatar)
      }
      if (data.role !== undefined) {
        setParts.push(`role = $${paramCount++}`)
        values.push(data.role)
      }
      
      if (setParts.length === 0) {
        throw new Error('No data provided for update')
      }
      
      values.push(userId)
      
      const result = await query(
        `UPDATE user_profiles 
         SET ${setParts.join(', ')}, updated_at = NOW()
         WHERE user_id = $${paramCount}
         RETURNING *`,
        values
      )
      
      if (result.rows.length === 0) {
        throw new Error('User profile not found or access denied')
      }
      
      // Also update email in users table if provided
      if (data.email) {
        await query(
          'UPDATE users SET email = $1, updated_at = NOW() WHERE id = $2',
          [data.email.toLowerCase(), userId]
        )
      }
      
      return result.rows[0] as UserProfile
    } catch (error) {
      console.error('Error updating user profile:', error)
      throw new Error('Failed to update user profile')
    }
  }

  async changePassword(userId: string, newPassword: string): Promise<boolean> {
    try {
      const saltRounds = 12
      const hashedPassword = await bcrypt.hash(newPassword, saltRounds)
      
      const result = await query(
        'UPDATE users SET encrypted_password = $1, updated_at = NOW() WHERE id = $2',
        [hashedPassword, userId]
      )
      
      return result.rowCount! > 0
    } catch (error) {
      console.error('Error changing password:', error)
      throw new Error('Failed to change password')
    }
  }

  async verifyPassword(email: string, password: string): Promise<User | null> {
    try {
      const user = await this.getUserByEmail(email)
      if (!user || !user.encrypted_password) {
        return null
      }
      
      const isValid = await bcrypt.compare(password, user.encrypted_password)
      if (!isValid) {
        return null
      }
      
      // Return user without password
      const { encrypted_password, ...safeUser } = user
      return safeUser as User
    } catch (error) {
      console.error('Error verifying password:', error)
      return null
    }
  }

  async getOrganizationUsers(organizationId: string, currentUserId?: string): Promise<UserProfile[]> {
    try {
      if (currentUserId) {
        await setCurrentUser(currentUserId)
      }
      
      const result = await query(
        `SELECT up.*, u.email_confirmed_at, u.created_at as user_created_at
         FROM user_profiles up
         INNER JOIN users u ON u.id = up.user_id
         WHERE up.organization_id = $1
         ORDER BY up.name ASC`,
        [organizationId]
      )
      
      return result.rows as UserProfile[]
    } catch (error) {
      console.error('Error fetching organization users:', error)
      throw new Error('Failed to fetch organization users')
    }
  }

  async deleteUser(userId: string, currentUserId?: string): Promise<boolean> {
    try {
      if (currentUserId) {
        await setCurrentUser(currentUserId)
      }
      
      // This will cascade delete the user profile due to foreign key constraints
      const result = await query('DELETE FROM users WHERE id = $1', [userId])
      return result.rowCount! > 0
    } catch (error) {
      console.error('Error deleting user:', error)
      throw new Error('Failed to delete user')
    }
  }

  async hasRole(userId: string, requiredRole: string): Promise<boolean> {
    try {
      const result = await query(`
        SELECT user_has_role($1) as has_role
      `, [requiredRole])
      
      return result.rows[0]?.has_role || false
    } catch (error) {
      console.error('Error checking user role:', error)
      return false
    }
  }

  async getUserOrganization(userId: string): Promise<string | null> {
    try {
      const result = await query(`
        SELECT organization_id 
        FROM user_profiles 
        WHERE user_id = $1 
        LIMIT 1
      `, [userId])
      
      return result.rows[0]?.organization_id || null
    } catch (error) {
      console.error('Error getting user organization:', error)
      return null
    }
  }

  async validateCredentials(email: string, password: string): Promise<{
    user: User;
    profile: UserProfile;
    organization: any;
  } | null> {
    try {
      // Verificar contraseña
      const user = await this.verifyPassword(email, password)
      if (!user) {
        return null
      }

      // Obtener perfil del usuario
      const profile = await this.getUserProfile(user.id)
      if (!profile) {
        return null
      }

      // Obtener información de la organización
      const orgResult = await query(
        'SELECT * FROM organizations WHERE id = $1 LIMIT 1',
        [profile.organization_id]
      )

      const organization = orgResult.rows[0]
      if (!organization) {
        return null
      }

      return { user, profile, organization }
    } catch (error) {
      console.error('Error validating credentials:', error)
      return null
    }
  }

  async getUserWithProfile(userId: string): Promise<{
    user: User;
    profile: UserProfile;
    organization: any;
  } | null> {
    try {
      // Obtener usuario
      const user = await this.getUserById(userId)
      if (!user) {
        return null
      }

      // Obtener perfil
      const profile = await this.getUserProfile(userId)
      if (!profile) {
        return null
      }

      // Obtener organización
      const orgResult = await query(
        'SELECT * FROM organizations WHERE id = $1 LIMIT 1',
        [profile.organization_id]
      )

      const organization = orgResult.rows[0]
      if (!organization) {
        return null
      }

      return { user, profile, organization }
    } catch (error) {
      console.error('Error getting user with profile:', error)
      return null
    }
  }
}

// Export singleton instance
export const pgUserService = new PostgreSQLUserService()