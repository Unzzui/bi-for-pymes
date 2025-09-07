import { z } from 'zod'

/**
 * Validation schemas using Zod
 */

// User schemas
export const userSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email('Invalid email address'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  avatar: z.string().url().optional(),
  role: z.enum(['admin', 'manager', 'analyst', 'viewer']),
  organizationId: z.string().uuid(),
})

export const createUserSchema = userSchema.omit({ id: true })
export const updateUserSchema = createUserSchema.partial()

// Auth schemas
export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Password must contain at least one lowercase letter, one uppercase letter, and one number'),
  confirmPassword: z.string(),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  organizationName: z.string().min(2, 'Organization name must be at least 2 characters').optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
})

// Organization schemas
export const organizationSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(2, 'Organization name must be at least 2 characters'),
  slug: z.string().min(2, 'Slug must be at least 2 characters').regex(/^[a-z0-9-]+$/, 'Slug can only contain lowercase letters, numbers, and hyphens'),
  logo: z.string().url().optional(),
  primaryColor: z.string().regex(/^#[0-9A-F]{6}$/i, 'Must be a valid hex color'),
  secondaryColor: z.string().regex(/^#[0-9A-F]{6}$/i, 'Must be a valid hex color'),
})

export const createOrganizationSchema = organizationSchema.omit({ id: true })
export const updateOrganizationSchema = createOrganizationSchema.partial()

// Data Quality schemas
export const dataQualityScoreSchema = z.object({
  metric: z.enum(['completeness', 'accuracy', 'consistency', 'timeliness', 'validity', 'uniqueness']),
  value: z.number().min(0).max(100),
  threshold: z.number().min(0).max(100),
  status: z.enum(['excellent', 'good', 'fair', 'poor', 'critical']),
  trend: z.enum(['up', 'down', 'stable']),
  lastUpdated: z.string().datetime(),
})

// Dashboard schemas
export const widgetPositionSchema = z.object({
  x: z.number().int().min(0),
  y: z.number().int().min(0),
})

export const widgetSizeSchema = z.object({
  width: z.number().int().min(1),
  height: z.number().int().min(1),
})

export const dashboardWidgetSchema = z.object({
  id: z.string().uuid(),
  type: z.enum(['metric-card', 'line-chart', 'bar-chart', 'pie-chart', 'table', 'progress-bar', 'gauge']),
  title: z.string().min(1, 'Widget title is required'),
  description: z.string().optional(),
  data: z.unknown(),
  position: widgetPositionSchema,
  size: widgetSizeSchema,
  config: z.record(z.string(), z.unknown()),
})

// API schemas
export const paginationParamsSchema = z.object({
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(10),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
})

// Common validation helpers
export const validateId = (id: string) => z.string().uuid().parse(id)
export const validateEmail = (email: string) => z.string().email().parse(email)
export const validateUrl = (url: string) => z.string().url().parse(url)
export const validateHexColor = (color: string) => z.string().regex(/^#[0-9A-F]{6}$/i).parse(color)