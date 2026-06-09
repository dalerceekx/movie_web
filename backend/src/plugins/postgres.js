import fp from 'fastify-plugin'
import pg from 'pg'

export const pgPlugin = fp(async (fastify) => {
  const pool = new pg.Pool({
    host:     process.env.DB_HOST     || 'localhost',
    port:     process.env.DB_PORT     || 5432,
    database: process.env.DB_NAME     || 'kinoplatforma',
    user:     process.env.DB_USER     || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  })

  await pool.query('SELECT 1') // Test connection
  fastify.log.info('✅ PostgreSQL connected')

  fastify.decorate('db', pool)

  fastify.addHook('onClose', async () => {
    await pool.end()
    fastify.log.info('PostgreSQL pool closed')
  })
})
