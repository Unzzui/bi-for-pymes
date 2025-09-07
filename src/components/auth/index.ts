/**
 * Authentication components barrel export
 * Centralized exports for all auth-related components
 */

export { LoginForm } from './LoginForm'
export { SignupForm } from './SignupForm'
export { AuthGuard, withAuthGuard, useAuthGuard } from './AuthGuard'
export { UserMenu, UserMenuCompact } from './UserMenu'

// Re-export auth service functions for convenience
export {
  signIn,
  signUp,
  signOut,
  resetPassword,
  updatePassword,
  getCurrentSession,
  refreshSession,
  updateUserProfile,
} from '@/services/auth'

// Re-export auth types for convenience
export type {
  AuthResponse,
  AuthResult,
  SignUpData,
  SignInData,
} from '@/services/auth'