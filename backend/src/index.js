import Fastify from 'fastify'
import dotenv from 'dotenv'
import ajvFormats from 'ajv-formats'

dotenv.config()

import { pgPlugin }        from './plugins/postgres.js'
import { redisPlugin }     from './plugins/redis.js'
import { jwtPlugin }       from './plugins/jwt.js'
import { corsPlugin }      from './plugins/cors.js'
import { rateLimitPlugin } from './plugins/rateLimit.js'
import { optionalAuthPlugin } from './middlewares/optionalAuth.js'
import { storagePlugin }   from './plugins/storage.js'
import fastifyMultipart    from '@fastify/multipart'

import authRoutes       from './routes/auth.js'
import movieRoutes      from './routes/movies.js'
import userRoutes       from './routes/users.js'
import adminRoutes      from './routes/admin.js'
import streamRoutes     from './routes/stream.js'
import categoriesRoutes from './routes/categories.js'
import uploadRoutes     from './routes/upload.js'

const app = Fastify({
  logger: {
    level: process.env.NODE_ENV === 'development' ? 'info' : 'warn',
    ...(process.env.NODE_ENV === 'development' && {
      transport: {
        target: 'pino-pretty',
        options: { colorize: true }
      }
    })
  },
  ajv: {
    customOptions: {
      formats: {
        uuid: true
      }
    },
    plugins: [ajvFormats]
  }
})

// ─── Global Error Handler ─────────────────────────────────────────────
app.setErrorHandler((error, request, reply) => {
  // Fastify validation errors
  if (error.validation) {
    const details = error.validation.map(err => ({
      field: err.instancePath.replace('/', '') || err.params.missingProperty || 'unknown',
      message: err.message
    }))
    return reply.code(400).send({
      error: 'Validation Error',
      message: 'So\'rov ma\'lumotlari noto\'g\'ri',
      details
    })
  }

  // Known errors with status code
  if (error.statusCode) {
    return reply.code(error.statusCode).send({
      error: error.name || 'Error',
      message: error.message
    })
  }

  // Unexpected errors — don't expose stack trace
  request.log.error(error)
  return reply.code(500).send({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development'
      ? error.message
      : 'Serverda xatolik yuz berdi'
  })
})

// ─── Not Found Handler ────────────────────────────────────────────────
app.setNotFoundHandler((request, reply) => {
  reply.code(404).send({
    error: 'Not Found',
    message: `Route ${request.method}:${request.url} topilmadi`
  })
})

// ─── Plugins ──────────────────────────────────────────────────────────
await app.register(fastifyMultipart, {
  limits: {
    fileSize: 500 * 1024 * 1024 // 500MB max limit
  }
})
await app.register(corsPlugin)
await app.register(rateLimitPlugin)
await app.register(pgPlugin)
await app.register(redisPlugin)
await app.register(jwtPlugin)
await app.register(storagePlugin)
await app.register(optionalAuthPlugin)

// ─── Routes ───────────────────────────────────────────────────────────
await app.register(authRoutes,       { prefix: '/api/auth' })
await app.register(movieRoutes,      { prefix: '/api/movies' })
await app.register(userRoutes,       { prefix: '/api/users' })
await app.register(adminRoutes,      { prefix: '/api/admin' })
await app.register(streamRoutes,     { prefix: '/api/stream' })
await app.register(categoriesRoutes, { prefix: '/api' })
await app.register(uploadRoutes,     { prefix: '/api/upload' })

// ─── Health Check ─────────────────────────────────────────────────────
app.get('/health', async () => ({
  status: 'ok',
  timestamp: new Date(),
  uptime: process.uptime()
}))

// ─── Graceful Shutdown ────────────────────────────────────────────────
const gracefulShutdown = async (signal) => {
  app.log.info(`${signal} received — shutting down gracefully...`)
  try {
    await app.close()
    app.log.info('Server closed')
    process.exit(0)
  } catch (err) {
    app.log.error('Error during shutdown:', err)
    process.exit(1)
  }
}

process.on('SIGINT', () => gracefulShutdown('SIGINT'))
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'))

// ─── Start ────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000
try {
  await app.listen({ port: PORT, host: '0.0.0.0' })
  console.log(`🚀 Server running on port ${PORT}`)
} catch (err) {
  app.log.error(err)
  process.exit(1)
}
