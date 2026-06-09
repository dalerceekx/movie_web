import fp from 'fastify-plugin'
import { createClient } from 'redis'

export const redisPlugin = fp(async (fastify) => {
  const client = createClient({ url: process.env.REDIS_URL || 'redis://localhost:6379' })

  client.on('error', (err) => fastify.log.error('Redis error:', err))

  await client.connect()
  fastify.log.info('✅ Redis connected')

  fastify.decorate('redis', client)

  fastify.addHook('onClose', async () => {
    await client.quit()
  })
})
