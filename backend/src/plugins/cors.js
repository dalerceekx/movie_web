import fp from 'fastify-plugin'
import fastifyCors from '@fastify/cors'

export const corsPlugin = fp(async (fastify) => {
  await fastify.register(fastifyCors, {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']
  })
})
