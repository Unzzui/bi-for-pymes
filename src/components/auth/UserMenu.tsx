'use client'

/**
 * User menu component with profile management and sign out
 * Displays user information and provides access to account settings
 */

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { signOut } from '@/services/auth'
import { getCurrentUser, getCurrentOrganization } from '@/services/supabase/client'
import { 
  User, 
  Settings, 
  LogOut, 
  ChevronDown, 
  Building2,
  Loader2,
  Shield,
  CreditCard
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Avatar } from '@/components/ui/Avatar'
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/DropdownMenu'
import type { User as SupabaseUser } from '@supabase/supabase-js'
import type { Organization, UserProfile } from '@/types/supabase'

interface UserMenuProps {
  className?: string
  showOrganization?: boolean
}

interface UserData {
  user: SupabaseUser
  profile: UserProfile | null
  organization: Organization | null
}

export function UserMenu({ 
  className = '',
  showOrganization = true 
}: UserMenuProps) {
  const router = useRouter()
  
  const [userData, setUserData] = useState<UserData | null>(null)
  const [loading, setLoading] = useState(true)
  const [signingOut, setSigningOut] = useState(false)

  useEffect(() => {
    const loadUserData = async () => {
      try {
        const user = await getCurrentUser()
        if (!user) {
          setLoading(false)
          return
        }

        const organization = showOrganization ? await getCurrentOrganization() : null

        // In a real implementation, you'd fetch the full profile here
        const profile: UserProfile | null = organization ? {
          id: 'profile-id',
          user_id: user.id,
          organization_id: organization.id,
          email: user.email || '',
          name: user.user_metadata?.name || user.email || '',
          avatar: user.user_metadata?.avatar_url || null,
          role: 'viewer', // This should come from the database
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        } : null

        setUserData({ user, profile, organization })
      } catch (error) {
        console.error('Error loading user data:', error)
      } finally {
        setLoading(false)
      }
    }

    loadUserData()
  }, [showOrganization])

  const handleSignOut = async () => {
    setSigningOut(true)
    try {
      const result = await signOut()
      if (result.success) {
        router.push('/auth/login')
      } else {
        console.error('Sign out failed:', result.error)
        // Handle error - maybe show a toast
      }
    } catch (error) {
      console.error('Sign out error:', error)
    } finally {
      setSigningOut(false)
    }
  }

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin':
        return 'text-destructive'
      case 'manager':
        return 'text-orange-600'
      case 'analyst':
        return 'text-primary'
      case 'viewer':
        return 'text-muted-foreground'
      default:
        return 'text-muted-foreground'
    }
  }

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'admin':
        return <Shield className="w-3 h-3" />
      case 'manager':
        return <CreditCard className="w-3 h-3" />
      default:
        return null
    }
  }

  if (loading) {
    return (
      <div className={`flex items-center ${className}`}>
        <Loader2 className="h-4 w-4 animate-spin" />
      </div>
    )
  }

  if (!userData?.user) {
    return (
      <div className={className}>
        <Link href="/auth/login">
          <Button variant="outline" size="sm">
            Sign In
          </Button>
        </Link>
      </div>
    )
  }

  const { user, profile, organization } = userData
  const displayName = profile?.name || user.user_metadata?.name || user.email || 'User'
  const displayEmail = profile?.email || user.email || ''

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className={`flex items-center space-x-2 px-2 py-1 ${className}`}
        >
          <Avatar
            src={profile?.avatar || user.user_metadata?.avatar_url}
            alt={displayName}
            fallback={displayName.charAt(0).toUpperCase()}
            size="sm"
          />
          <div className="flex flex-col items-start min-w-0">
            <span className="text-sm font-medium text-foreground truncate">
              {displayName}
            </span>
            {showOrganization && organization && (
              <span className="text-xs text-muted-foreground truncate">
                {organization.name}
              </span>
            )}
          </div>
          <ChevronDown className="h-4 w-4 text-muted-foreground" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="pb-2">
          <div className="flex items-center space-x-2">
            <Avatar
              src={profile?.avatar || user.user_metadata?.avatar_url}
              alt={displayName}
              fallback={displayName.charAt(0).toUpperCase()}
              size="sm"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">
                {displayName}
              </p>
              <p className="text-xs text-muted-foreground truncate">
                {displayEmail}
              </p>
              {profile && (
                <div className={`flex items-center space-x-1 text-xs mt-1 ${getRoleColor(profile.role)}`}>
                  {getRoleBadge(profile.role)}
                  <span className="capitalize">{profile.role}</span>
                </div>
              )}
            </div>
          </div>
        </DropdownMenuLabel>

        {organization && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuLabel className="py-2">
              <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                <Building2 className="h-3 w-3" />
                <span className="truncate">{organization.name}</span>
              </div>
            </DropdownMenuLabel>
          </>
        )}

        <DropdownMenuSeparator />

        <DropdownMenuItem asChild>
          <Link 
            href={organization ? `/org/${organization.slug}/settings/profile` : '/settings/profile'}
            className="flex items-center"
          >
            <User className="mr-2 h-4 w-4" />
            Profile Settings
          </Link>
        </DropdownMenuItem>

        <DropdownMenuItem asChild>
          <Link 
            href={organization ? `/org/${organization.slug}/settings` : '/settings'}
            className="flex items-center"
          >
            <Settings className="mr-2 h-4 w-4" />
            {organization ? 'Organization Settings' : 'Settings'}
          </Link>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          onClick={handleSignOut}
          disabled={signingOut}
          className="flex items-center text-destructive focus:text-destructive focus:bg-destructive/10"
        >
          {signingOut ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <LogOut className="mr-2 h-4 w-4" />
          )}
          {signingOut ? 'Signing out...' : 'Sign Out'}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

// Simplified version for mobile or compact layouts
export function UserMenuCompact({ className = '' }: { className?: string }) {
  const [userData, setUserData] = useState<UserData | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const loadUserData = async () => {
      try {
        const user = await getCurrentUser()
        if (user) {
          setUserData({ user, profile: null, organization: null })
        }
      } catch (error) {
        console.error('Error loading user data:', error)
      } finally {
        setLoading(false)
      }
    }

    loadUserData()
  }, [])

  const handleSignOut = async () => {
    try {
      const result = await signOut()
      if (result.success) {
        router.push('/auth/login')
      }
    } catch (error) {
      console.error('Sign out error:', error)
    }
  }

  if (loading) {
    return <Loader2 className={`h-4 w-4 animate-spin ${className}`} />
  }

  if (!userData?.user) {
    return (
      <Link href="/auth/login" className={className}>
        <Button variant="outline" size="sm">
          Sign In
        </Button>
      </Link>
    )
  }

  const displayName = userData.user.user_metadata?.name || userData.user.email || 'User'

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className={className}>
          <Avatar
            src={userData.user.user_metadata?.avatar_url}
            alt={displayName}
            fallback={displayName.charAt(0).toUpperCase()}
            size="xs"
          />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end">
        <DropdownMenuItem asChild>
          <Link href="/settings/profile">
            <User className="mr-2 h-4 w-4" />
            Profile
          </Link>
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem onClick={handleSignOut}>
          <LogOut className="mr-2 h-4 w-4" />
          Sign Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}