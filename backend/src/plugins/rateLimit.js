import fp from 'fastify-plugin'
import fastifyRateLimit from '@fastify/rate-limit'

export const rateLimitPlugin = fp(async (fastify) => {
  await fastify.register(fastifyRateLimit, {
    global: true,
    max: 100,
    timeWindow: '1 minute',
    errorResponseBuilder: () => ({
      error: 'Too Many Requests',
      message: 'Juda ko\'p so\'rov. Bir daqiqadan so\'ng qayta urinib ko\'ring.'
    })
  })
})
