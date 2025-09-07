/**
 * Database services barrel export
 * Centralized exports for all database service functionality
 */

// Organization services
export {
  ClientOrganizationService,
  ServerOrganizationService,
  createOrganizationService,
} from './organizations'
export type { OrganizationService } from './organizations'

// Dashboard services
export {
  ClientDashboardService,
  ServerDashboardService,
  createDashboardService,
} from './dashboards'
export type { DashboardService } from './dashboards'

// Metrics services
export {
  ClientMetricService,
  ServerMetricService,
  createMetricService,
} from './metrics'
export type { 
  MetricService, 
  MetricsSummary 
} from './metrics'

// User services
export {
  ClientUserService,
  ServerUserService,
  createUserService,
} from './users'
export type { UserService } from './users'

// Convenience factory function to create all services at once
export const createDatabaseServices = (isServer = false) => ({
  organizations: createOrganizationService(isServer),
  dashboards: createDashboardService(isServer),
  metrics: createMetricService(isServer),
  users: createUserService(isServer),
})

// Service types for dependency injection or type annotation
export interface DatabaseServices {
  organizations: ReturnType<typeof createOrganizationService>
  dashboards: ReturnType<typeof createDashboardService>
  metrics: ReturnType<typeof createMetricService>
  users: ReturnType<typeof createUserService>
}