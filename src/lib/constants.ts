/**
 * Application constants
 */

// API endpoints
export const API_ENDPOINTS = {
  AUTH: '/api/auth',
  DASHBOARD: '/api/dashboard',
  USERS: '/api/users',
  REPORTS: '/api/reports',
  DATA_QUALITY: '/api/data-quality',
} as const

// Route paths
export const ROUTES = {
  HOME: '/',
  DASHBOARD: '/dashboard',
  LOGIN: '/login',
  SIGNUP: '/signup',
  PROFILE: '/profile',
  SETTINGS: '/settings',
  REPORTS: '/reports',
  DATA_QUALITY: '/data-quality',
} as const

// Data quality metrics
export const DATA_QUALITY_METRICS = {
  COMPLETENESS: 'completeness',
  ACCURACY: 'accuracy',
  CONSISTENCY: 'consistency',
  TIMELINESS: 'timeliness',
  VALIDITY: 'validity',
  UNIQUENESS: 'uniqueness',
} as const

// Chart colors
export const CHART_COLORS = {
  PRIMARY: '#3B82F6',
  SUCCESS: '#10B981',
  WARNING: '#F59E0B',
  ERROR: '#EF4444',
  INFO: '#6366F1',
  NEUTRAL: '#6B7280',
} as const

// Breakpoints (matching Tailwind defaults)
export const BREAKPOINTS = {
  SM: 640,
  MD: 768,
  LG: 1024,
  XL: 1280,
  '2XL': 1536,
} as const