'use client'

/**
 * Signup form component with organization support
 * Handles user registration with organization validation and profile creation
 */

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { signUp } from '@/services/auth'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card } from '@/components/ui/Card'
import { Alert } from '@/components/ui/Alert'
import { Eye, EyeOff, UserPlus, Loader2, Check, X } from 'lucide-react'

interface SignupFormProps {
  organizationSlug?: string
  redirectTo?: string
  className?: string
}

interface FormData {
  name: string
  email: string
  password: string
  confirmPassword: string
  organizationSlug: string
}

interface FormErrors {
  name?: string
  email?: string
  password?: string
  confirmPassword?: string
  organizationSlug?: string
  general?: string
}

interface PasswordRequirement {
  label: string
  test: (password: string) => boolean
  met: boolean
}

export function SignupForm({ 
  organizationSlug, 
  redirectTo,
  className = '' 
}: SignupFormProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  
  // Get redirect URL from search params or props
  const redirect = redirectTo || searchParams.get('redirect')
  const orgFromParams = organizationSlug || searchParams.get('org')

  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    organizationSlug: orgFromParams || ''
  })

  const [errors, setErrors] = useState<FormErrors>({})
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  // Password requirements
  const passwordRequirements: PasswordRequirement[] = [
    {
      label: 'At least 8 characters',
      test: (password: string) => password.length >= 8,
      met: formData.password.length >= 8
    },
    {
      label: 'Contains uppercase letter',
      test: (password: string) => /[A-Z]/.test(password),
      met: /[A-Z]/.test(formData.password)
    },
    {
      label: 'Contains lowercase letter',
      test: (password: string) => /[a-z]/.test(password),
      met: /[a-z]/.test(formData.password)
    },
    {
      label: 'Contains number',
      test: (password: string) => /\d/.test(password),
      met: /\d/.test(formData.password)
    }
  ]

  const isPasswordValid = passwordRequirements.every(req => req.met)

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {}

    if (!formData.name.trim()) {
      newErrors.name = 'Full name is required'
    }

    if (!formData.email) {
      newErrors.email = 'Email is required'
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address'
    }

    if (!formData.password) {
      newErrors.password = 'Password is required'
    } else if (!isPasswordValid) {
      newErrors.password = 'Password does not meet requirements'
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password'
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match'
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
      const result = await signUp({
        name: formData.name.trim(),
        email: formData.email.toLowerCase().trim(),
        password: formData.password,
        organizationSlug: formData.organizationSlug.toLowerCase().trim()
      })

      if (!result.success || !result.data?.user) {
        setErrors({ general: result.error || 'Registration failed' })
        return
      }

      // Successful registration - show success message or redirect
      if (result.data.session) {
        // User is immediately signed in
        if (redirect && redirect !== '/auth/signup') {
          router.push(redirect)
        } else if (result.data.profile?.organization) {
          const org = result.data.profile.organization as any
          router.push(`/org/${org.slug}/dashboard`)
        } else {
          router.push('/dashboard')
        }
      } else {
        // Email verification required
        router.push('/auth/verify-email?email=' + encodeURIComponent(formData.email))
      }
    } catch (error) {
      console.error('Signup error:', error)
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
          Create account
        </h1>
        <p className="text-muted-foreground mt-2">
          Get started with your data quality dashboard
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

        {/* Full Name */}
        <div>
          <label 
            htmlFor="name" 
            className="block text-sm font-medium text-foreground mb-1"
          >
            Full name
          </label>
          <Input
            id="name"
            type="text"
            value={formData.name}
            onChange={handleInputChange('name')}
            placeholder="John Doe"
            disabled={isLoading}
            error={errors.name}
            className="w-full"
          />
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
              placeholder="Create a strong password"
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
          
          {/* Password Requirements */}
          {formData.password && (
            <div className="mt-2 space-y-1">
              {passwordRequirements.map((req, index) => (
                <div 
                  key={index}
                  className={`flex items-center text-xs ${
                    req.met 
                      ? 'text-green-600' 
                      : 'text-muted-foreground'
                  }`}
                >
                  {req.met ? (
                    <Check size={12} className="mr-1" />
                  ) : (
                    <X size={12} className="mr-1" />
                  )}
                  {req.label}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Confirm Password */}
        <div>
          <label 
            htmlFor="confirmPassword" 
            className="block text-sm font-medium text-foreground mb-1"
          >
            Confirm password
          </label>
          <div className="relative">
            <Input
              id="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              value={formData.confirmPassword}
              onChange={handleInputChange('confirmPassword')}
              placeholder="Confirm your password"
              disabled={isLoading}
              error={errors.confirmPassword}
              className="w-full pr-10"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              disabled={isLoading}
            >
              {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        {/* Submit Button */}
        <Button
          type="submit"
          disabled={isLoading || !isPasswordValid}
          className="w-full"
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Creating account...
            </>
          ) : (
            <>
              <UserPlus className="mr-2 h-4 w-4" />
              Create account
            </>
          )}
        </Button>
      </form>

      {/* Footer Links */}
      <div className="mt-6 text-center">
        <div className="text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link
            href={`/auth/login${orgFromParams ? `?org=${orgFromParams}` : ''}`}
            className="text-primary hover:text-primary/80 font-medium"
          >
            Sign in
          </Link>
        </div>
      </div>
    </Card>
  )
}