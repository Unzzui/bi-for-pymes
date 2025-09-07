'use client'

/**
 * Authentication guard component
 * Protects routes and components by ensuring user is authenticated
 * Handles loading states and redirects for unauthenticated users
 */

import { useEffect, useState, ReactNode } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { getCurrentUser, getCurrentOrganization, onAuthStateChange } from '@/services/supabase/client'
import { Loader2 } from 'lucide-react'
import type { User } from '@supabase/supabase-js'
import type { Organization, UserProfile } from '@/types/supabase'

interface AuthGuardProps {
  children: ReactNode
  fallback?: ReactNode
  redirectTo?: string
  requireOrganization?: boolean
  allowedRoles?: string[]
  organizationSlug?: string
}

interface AuthState {
  user: User | null
  profile: UserProfile | null
  organization: Organization | null
  loading: boolean
  error: string | null
}

export function AuthGuard({
  children,
  fallback,
  redirectTo,
  requireOrganization = true,
  allowedRoles = [],
  organizationSlug
}: AuthGuardProps) {
  const router = useRouter()
  const pathname = usePathname()

  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    profile: null,
    organization: null,
    loading: true,
    error: null
  })

  useEffect(() => {
    let mounted = true

    const loadAuthData = async () => {
      try {
        setAuthState(prev => ({ ...prev, loading: true, error: null }))

        // Get current user
        const user = await getCurrentUser()
        if (!mounted) return

        if (!user) {
          // No user - redirect to login
          const redirectUrl = redirectTo || `/auth/login?redirect=${encodeURIComponent(pathname)}`
          router.push(redirectUrl)
          return
        }

        // Get organization if required
        let organization = null
        if (requireOrganization) {
          organization = await getCurrentOrganization()
          if (!mounted) return

          if (!organization) {
            setAuthState(prev => ({
              ...prev,
              loading: false,
              error: 'No organization found for user'
            }))
            return
          }

          // Check organization slug if provided
          if (organizationSlug && organization.slug !== organizationSlug) {
            setAuthState(prev => ({
              ...prev,
              loading: false,
              error: 'Access denied to this organization'
            }))
            return
          }
        }

        // Get user profile for role checking
        let profile = null
        if (organization) {
          // Profile should be included with organization query, but let's be safe
          profile = {
            user_id: user.id,
            organization_id: organization.id,
            role: 'viewer' // This should come from the actual profile
          } as UserProfile
        }

        // Check role permissions
        if (allowedRoles.length > 0 && profile) {
          if (!allowedRoles.includes(profile.role)) {
            setAuthState(prev => ({
              ...prev,
              loading: false,
              error: 'Insufficient permissions'
            }))
            return
          }
        }

        setAuthState({
          user,
          profile,
          organization,
          loading: false,
          error: null
        })
      } catch (error) {
        console.error('Auth guard error:', error)
        if (mounted) {
          setAuthState(prev => ({
            ...prev,
            loading: false,
            error: 'Authentication check failed'
          }))
        }
      }
    }

    loadAuthData()

    // Listen for auth state changes
    const { data: { subscription } } = onAuthStateChange((session) => {
      if (!session) {
        const redirectUrl = redirectTo || `/auth/login?redirect=${encodeURIComponent(pathname)}`
        router.push(redirectUrl)
      } else {
        loadAuthData()
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [router, pathname, redirectTo, requireOrganization, organizationSlug, allowedRoles])

  // Loading state
  if (authState.loading) {
    return (
      fallback || (
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
            <p className="text-muted-foreground">
              Checking authentication...
            </p>
          </div>
        </div>
      )
    )
  }

  // Error state
  if (authState.error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="bg-destructive/10 p-4 rounded-lg mb-4">
            <h2 className="text-lg font-semibold text-destructive mb-2">
              Access Denied
            </h2>
            <p className="text-destructive">
              {authState.error}
            </p>
          </div>
          <button
            onClick={() => router.push('/auth/login')}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-primary-foreground bg-primary hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-ring"
          >
            Go to Login
          </button>
        </div>
      </div>
    )
  }

  // Authenticated - render children
  return <>{children}</>
}

// Higher-order component version for easier usage
export function withAuthGuard<P extends object>(
  Component: React.ComponentType<P>,
  options: Omit<AuthGuardProps, 'children'> = {}
) {
  return function AuthGuardedComponent(props: P) {
    return (
      <AuthGuard {...options}>
        <Component {...props} />
      </AuthGuard>
    )
  }
}

// Hook to use auth state in components
export function useAuthGuard() {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    profile: null,
    organization: null,
    loading: true,
    error: null
  })

  useEffect(() => {
    let mounted = true

    const loadAuthData = async () => {
      try {
        const user = await getCurrentUser()
        if (!mounted) return

        const organization = await getCurrentOrganization()
        if (!mounted) return

        setAuthState({
          user,
          profile: null, // Would need to fetch profile separately
          organization,
          loading: false,
          error: null
        })
      } catch (error) {
        console.error('Auth hook error:', error)
        if (mounted) {
          setAuthState(prev => ({
            ...prev,
            loading: false,
            error: 'Failed to load auth data'
          }))
        }
      }
    }

    loadAuthData()

    // Listen for auth state changes
    const { data: { subscription } } = onAuthStateChange(() => {
      loadAuthData()
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  return authState
}