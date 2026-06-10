import fp from 'fastify-plugin'
import fastifyJwt from '@fastify/jwt'

export const jwtPlugin = fp(async (fastify) => {
  await fastify.register(fastifyJwt, {
    secret: process.env.JWT_ACCESS_SECRET || 'fallback_secret_change_in_production',
    sign: { expiresIn: process.env.JWT_ACCESS_EXPIRES || '15m' }
  })

  // Authenticate decorator
  fastify.decorate('authenticate', async (request, reply) => {
    try {
      await request.jwtVerify()
    } catch (err) {
      return reply.code(401).send({ error: 'Unauthorized', message: 'Token yaroqsiz yoki muddati o\'tgan' })
    }
  })

  // Admin only decorator
  fastify.decorate('adminOnly', async (request, reply) => {
    try {
      await request.jwtVerify()
      if (request.user.role !== 'admin') {
        return reply.code(403).send({ error: 'Forbidden', message: 'Faqat adminlar uchun' })
      }
    } catch (err) {
      return reply.code(401).send({ error: 'Unauthorized' })
    }
  })

  // Premium check decorator
  fastify.decorate('premiumOnly', async (request, reply) => {
    try {
      await request.jwtVerify()
      const isPremium = request.user.premium_until && 
                        new Date(request.user.premium_until) > new Date()
      if (!isPremium && request.user.role !== 'admin') {
        return reply.code(403).send({ error: 'Premium kerak', message: 'Bu kontent faqat premium foydalanuvchilar uchun' })
      }
    } catch (err) {
      if (err.statusCode === 401) {
        return reply.code(401).send({ error: 'Unauthorized', message: 'Token yaroqsiz yoki muddati o\'tgan' })
      }
      return reply.code(401).send({ error: 'Unauthorized' })
    }
  })
})
