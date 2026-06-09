import { register, login, refresh, logout, me } from '../controllers/auth.controller.js'
import { registerSchema, loginSchema, refreshSchema } from '../schemas/auth.schema.js'

export default async function authRoutes(fastify) {

  // POST /api/auth/register
  fastify.post('/register', {
    config: { rateLimit: { max: 5, timeWindow: '1 minute' } },
    schema: registerSchema
  }, register)

  // POST /api/auth/login
  fastify.post('/login', {
    config: { rateLimit: { max: 10, timeWindow: '1 minute' } },
    schema: loginSchema
  }, login)

  // POST /api/auth/refresh
  fastify.post('/refresh', {
    schema: refreshSchema
  }, refresh)

  // POST /api/auth/logout
  fastify.post('/logout', logout)

  // GET /api/auth/me  (protected)
  fastify.get('/me', {
    onRequest: [fastify.authenticate]
  }, me)
}
