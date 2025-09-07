/**
 * Legacy Supabase service - DEPRECATED
 * This file is kept for backward compatibility.
 * Please use the new service structure in /services/supabase/
 */

// Re-export from the new service structure
export {
  supabase,
  createClient,
  createServerClient,
  createRouteClient,
  createMiddlewareClient,
} from './supabase'

// Re-export types
export type {
  Database,
  Tables,
  Inserts,
  Updates,
  Enums,
  Organization,
  UserProfile,
  Dashboard,
  DataSource,
  Metric,
  MetricHistory,
} from './supabase'

// Note: This file will be removed in a future version.
// Update your imports to use:
// import { supabase } from '@/services/supabase'