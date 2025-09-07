/**
 * Authentication service for Supabase
 * Handles sign in, sign up, sign out, password reset, and session management
 */

import { createClient } from '@/services/supabase/client'
import { getOrganizationBySlug } from '@/services/supabase/server'
import type { AuthError, User, Session } from '@supabase/supabase-js'
import type { UserProfile, Organization } from '@/types/supabase'

export interface SignUpData {
  email: string
  password: string
  name: string
  organizationSlug: string
}

export interface SignInData {
  email: string
  password: string
  organizationSlug?: string
}

export interface AuthResponse<T = any> {
  data: T | null
  error: string | null
  success: boolean
}

export interface AuthResult {
  user: User | null
  session: Session | null
  profile: UserProfile | null
}

// Sign up new user with organization
export async function signUp({ 
  email, 
  password, 
  name, 
  organizationSlug 
}: SignUpData): Promise<AuthResponse<AuthResult>> {
  try {
    const supabase = createClient()
    
    // Check if organization exists and allows registration
    const organization = await getOrganizationBySlug(organizationSlug)
    if (!organization) {
      return {
        data: null,
        error: 'Organization not found',
        success: false
      }
    }

    const orgSettings = organization.settings as any
    if (!orgSettings?.allowRegistration) {
      return {
        data: null,
        error: 'Registration is not allowed for this organization',
        success: false
      }
    }

    // Sign up user
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
          organization_id: organization.id,
        }
      }
    })

    if (authError) {
      return {
        data: null,
        error: authError.message,
        success: false
      }
    }

    if (!authData.user) {
      return {
        data: null,
        error: 'User creation failed',
        success: false
      }
    }

    // Create user profile
    const { data: profileData, error: profileError } = await supabase
      .from('user_profiles')
      .insert({
        user_id: authData.user.id,
        email,
        name,
        organization_id: organization.id,
        role: 'viewer' // Default role
      })
      .select()
      .single()

    if (profileError) {
      console.error('Profile creation error:', profileError)
      // Continue despite profile error - they can complete profile later
    }

    return {
      data: {
        user: authData.user,
        session: authData.session,
        profile: profileData || null
      },
      error: null,
      success: true
    }
  } catch (error) {
    console.error('Sign up error:', error)
    return {
      data: null,
      error: 'An unexpected error occurred',
      success: false
    }
  }
}

// Sign in existing user
export async function signIn({ 
  email, 
  password, 
  organizationSlug 
}: SignInData): Promise<AuthResponse<AuthResult>> {
  try {
    const supabase = createClient()

    // Sign in user
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password
    })

    if (authError) {
      return {
        data: null,
        error: authError.message,
        success: false
      }
    }

    if (!authData.user) {
      return {
        data: null,
        error: 'Sign in failed',
        success: false
      }
    }

    // Get user profile with organization
    const { data: profileData, error: profileError } = await supabase
      .from('user_profiles')
      .select(`
        *,
        organization:organizations(*)
      `)
      .eq('user_id', authData.user.id)
      .single()

    if (profileError) {
      console.error('Profile fetch error:', profileError)
    }

    // If organization slug provided, verify access
    if (organizationSlug && profileData?.organization) {
      const userOrg = profileData.organization as Organization
      if (userOrg.slug !== organizationSlug) {
        await supabase.auth.signOut()
        return {
          data: null,
          error: 'Access denied to this organization',
          success: false
        }
      }
    }

    return {
      data: {
        user: authData.user,
        session: authData.session,
        profile: profileData || null
      },
      error: null,
      success: true
    }
  } catch (error) {
    console.error('Sign in error:', error)
    return {
      data: null,
      error: 'An unexpected error occurred',
      success: false
    }
  }
}

// Sign out user
export async function signOut(): Promise<AuthResponse<null>> {
  try {
    const supabase = createClient()
    
    const { error } = await supabase.auth.signOut()
    
    if (error) {
      return {
        data: null,
        error: error.message,
        success: false
      }
    }

    return {
      data: null,
      error: null,
      success: true
    }
  } catch (error) {
    console.error('Sign out error:', error)
    return {
      data: null,
      error: 'An unexpected error occurred',
      success: false
    }
  }
}

// Reset password
export async function resetPassword(email: string): Promise<AuthResponse<null>> {
  try {
    const supabase = createClient()
    
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset-password`
    })
    
    if (error) {
      return {
        data: null,
        error: error.message,
        success: false
      }
    }

    return {
      data: null,
      error: null,
      success: true
    }
  } catch (error) {
    console.error('Password reset error:', error)
    return {
      data: null,
      error: 'An unexpected error occurred',
      success: false
    }
  }
}

// Update password
export async function updatePassword(newPassword: string): Promise<AuthResponse<null>> {
  try {
    const supabase = createClient()
    
    const { error } = await supabase.auth.updateUser({
      password: newPassword
    })
    
    if (error) {
      return {
        data: null,
        error: error.message,
        success: false
      }
    }

    return {
      data: null,
      error: null,
      success: true
    }
  } catch (error) {
    console.error('Password update error:', error)
    return {
      data: null,
      error: 'An unexpected error occurred',
      success: false
    }
  }
}

// Get current session
export async function getCurrentSession(): Promise<AuthResponse<Session>> {
  try {
    const supabase = createClient()
    
    const { data: { session }, error } = await supabase.auth.getSession()
    
    if (error) {
      return {
        data: null,
        error: error.message,
        success: false
      }
    }

    return {
      data: session,
      error: null,
      success: true
    }
  } catch (error) {
    console.error('Session fetch error:', error)
    return {
      data: null,
      error: 'An unexpected error occurred',
      success: false
    }
  }
}

// Refresh session
export async function refreshSession(): Promise<AuthResponse<Session>> {
  try {
    const supabase = createClient()
    
    const { data: { session }, error } = await supabase.auth.refreshSession()
    
    if (error) {
      return {
        data: null,
        error: error.message,
        success: false
      }
    }

    return {
      data: session,
      error: null,
      success: true
    }
  } catch (error) {
    console.error('Session refresh error:', error)
    return {
      data: null,
      error: 'An unexpected error occurred',
      success: false
    }
  }
}

// Update user profile
export async function updateUserProfile(updates: Partial<UserProfile>): Promise<AuthResponse<UserProfile>> {
  try {
    const supabase = createClient()
    const user = await supabase.auth.getUser()
    
    if (!user.data.user) {
      return {
        data: null,
        error: 'User not authenticated',
        success: false
      }
    }

    const { data, error } = await supabase
      .from('user_profiles')
      .update(updates)
      .eq('user_id', user.data.user.id)
      .select()
      .single()
    
    if (error) {
      return {
        data: null,
        error: error.message,
        success: false
      }
    }

    return {
      data,
      error: null,
      success: true
    }
  } catch (error) {
    console.error('Profile update error:', error)
    return {
      data: null,
      error: 'An unexpected error occurred',
      success: false
    }
  }
}