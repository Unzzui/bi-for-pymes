/**
 * PostgreSQL client configuration using PG* environment variables
 * Direct database connection for server-side operations
 */

import { Pool, PoolClient } from 'pg'

// Database connection configuration using PG* environment variables
const config = {
  host: process.env.PGHOST,
  port: parseInt(process.env.PGPORT || '5432'),
  database: process.env.PGDATABASE,
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  max: 10, // maximum number of clients in the pool
  idleTimeoutMillis: 30000, // how long a client is allowed to remain idle
  connectionTimeoutMillis: 2000, // how long to wait for connection
}

// Create connection pool
let pool: Pool | null = null

export const getPool = () => {
  if (!pool) {
    pool = new Pool(config)
    
    // Handle pool errors
    pool.on('error', (err) => {
      console.error('Unexpected error on idle client', err)
    })
  }
  
  return pool
}

// Get a client from the pool
export const getClient = async (): Promise<PoolClient> => {
  const pool = getPool()
  return await pool.connect()
}

// Execute query with automatic client management
export const query = async (text: string, params?: any[]) => {
  const client = await getClient()
  
  try {
    const result = await client.query(text, params)
    return result
  } catch (error) {
    console.error('Database query error:', error)
    throw error
  } finally {
    client.release()
  }
}

// Transaction helper
export const transaction = async <T>(callback: (client: PoolClient) => Promise<T>): Promise<T> => {
  const client = await getClient()
  
  try {
    await client.query('BEGIN')
    const result = await callback(client)
    await client.query('COMMIT')
    return result
  } catch (error) {
    await client.query('ROLLBACK')
    console.error('Transaction error:', error)
    throw error
  } finally {
    client.release()
  }
}

// Helper to set current user for RLS
export const setCurrentUser = async (userId: string, client?: PoolClient) => {
  const dbClient = client || await getClient()
  
  try {
    await dbClient.query('SELECT set_config($1, $2, false)', ['app.current_user_id', userId])
    if (!client) {
      dbClient.release()
    }
  } catch (error) {
    if (!client) {
      dbClient.release()
    }
    throw error
  }
}

// Test database connection
export const testConnection = async () => {
  try {
    const result = await query('SELECT NOW() as current_time, version() as version')
    console.log('Database connection successful:', result.rows[0])
    return true
  } catch (error) {
    console.error('Database connection failed:', error)
    return false
  }
}

// Close pool (for graceful shutdown)
export const closePool = async () => {
  if (pool) {
    await pool.end()
    pool = null
  }
}