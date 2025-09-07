'use client'

/**
 * Login form component with organization support
 * Handles sign in with email/password and organization validation
 */

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { signIn } from '@/services/auth'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card } from '@/components/ui/Card'
import { Alert } from '@/components/ui/Alert'
import { Eye, EyeOff, LogIn, Loader2 } from 'lucide-react'

interface LoginFormProps {
  organizationSlug?: string
  redirectTo?: string
  className?: string
}

interface FormData {
  email: string
  password: string
  organizationSlug: string
}

interface FormErrors {
  email?: string
  password?: string
  organizationSlug?: string
  general?: string
}

export function LoginForm({ 
  organizationSlug, 
  redirectTo,
  className = '' 
}: LoginFormProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  
  // Get redirect URL from search params or props
  const redirect = redirectTo || searchParams.get('redirect')
  const orgFromParams = organizationSlug || searchParams.get('org')

  const [formData, setFormData] = useState<FormData>({
    email: '',
    password: '',
    organizationSlug: orgFromParams || ''
  })

  const [errors, setErrors] = useState<FormErrors>({})
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {}

    if (!formData.email) {
      newErrors.email = 'Email is required'
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address'
    }

    if (!formData.password) {
      newErrors.password = 'Password is required'
    }

    if (!formData.organizationSlug) {
      newErrors.organizationSlug = 'Organization is required'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) return
    
    setIsLoading(true)
    setErrors({})

    try {
      const result = await signIn({
        email: formData.email.toLowerCase().trim(),
        password: formData.password,
        organizationSlug: formData.organizationSlug.toLowerCase().trim()
      })

      if (!result.success || !result.data?.user) {
        setErrors({ general: result.error || 'Sign in failed' })
        return
      }

      // Successful login - redirect appropriately
      if (redirect && redirect !== '/auth/login') {
        router.push(redirect)
      } else if (result.data.profile?.organization) {
        const org = result.data.profile.organization as any
        router.push(`/org/${org.slug}/dashboard`)
      } else {
        router.push('/dashboard')
      }
    } catch (error) {
      console.error('Login error:', error)
      setErrors({ general: 'An unexpected error occurred. Please try again.' })
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = (field: keyof FormData) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setFormData(prev => ({
      ...prev,
      [field]: e.target.value
    }))
    
    // Clear field-specific error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }))
    }
  }

  return (
    <Card className={`w-full max-w-md mx-auto p-6 ${className}`}>
      <div className="mb-6 text-center">
        <h1 className="text-2xl font-bold text-foreground">
          Welcome back
        </h1>
        <p className="text-muted-foreground mt-2">
          Sign in to your account
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* General Error */}
        {errors.general && (
          <Alert variant="destructive">
            {errors.general}
          </Alert>
        )}

        {/* Organization Slug */}
        <div>
          <label 
            htmlFor="organizationSlug" 
            className="block text-sm font-medium text-foreground mb-1"
          >
            Organization
          </label>
          <Input
            id="organizationSlug"
            type="text"
            value={formData.organizationSlug}
            onChange={handleInputChange('organizationSlug')}
            placeholder="your-organization"
            disabled={isLoading || !!orgFromParams}
            error={errors.organizationSlug}
            className="w-full"
          />
          {orgFromParams && (
            <p className="text-xs text-muted-foreground mt-1">
              Organization pre-selected from URL
            </p>
          )}
        </div>

        {/* Email */}
        <div>
          <label 
            htmlFor="email" 
            className="block text-sm font-medium text-foreground mb-1"
          >
            Email address
          </label>
          <Input
            id="email"
            type="email"
            value={formData.email}
            onChange={handleInputChange('email')}
            placeholder="you@example.com"
            disabled={isLoading}
            error={errors.email}
            className="w-full"
          />
        </div>

        {/* Password */}
        <div>
          <label 
            htmlFor="password" 
            className="block text-sm font-medium text-foreground mb-1"
          >
            Password
          </label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={formData.password}
              onChange={handleInputChange('password')}
              placeholder="Enter your password"
              disabled={isLoading}
              error={errors.password}
              className="w-full pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              disabled={isLoading}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        {/* Submit Button */}
        <Button
          type="submit"
          disabled={isLoading}
          className="w-full"
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Signing in...
            </>
          ) : (
            <>
              <LogIn className="mr-2 h-4 w-4" />
              Sign in
            </>
          )}
        </Button>
      </form>

      {/* Footer Links */}
      <div className="mt-6 text-center space-y-2">
        <Link
          href="/auth/reset-password"
          className="text-sm text-primary hover:text-primary/80"
        >
          Forgot your password?
        </Link>
        
        <div className="text-sm text-muted-foreground">
          Don't have an account?{' '}
          <Link
            href={`/auth/signup${orgFromParams ? `?org=${orgFromParams}` : ''}`}
            className="text-primary hover:text-primary/80 font-medium"
          >
            Sign up
          </Link>
        </div>
      </div>
    </Card>
  )
}