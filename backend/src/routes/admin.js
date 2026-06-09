import {
  getStats, getUsers, banUser, setPremium, changeUserRole,
  createMovie, updateMovie, deleteMovie,
  addMovieSource, addSeason, addEpisode, addEpisodeSource,
  createCategory, updateCategory, deleteCategory,
  createCountry, deleteCountry
} from '../controllers/admin.controller.js'
import {
  createMovieSchema, updateMovieSchema, addSourceSchema,
  addSeasonSchema, addEpisodeSchema
} from '../schemas/movie.schema.js'

export default async function adminRoutes(fastify) {
  fastify.addHook('onRequest', fastify.adminOnly)

  // ─── Dashboard ──────────────────────────────────────────────────────
  fastify.get('/stats', getStats)

  // ─── Users Management ──────────────────────────────────────────────
  fastify.get('/users', getUsers)

  fastify.patch('/users/:id/ban', {
    schema: {
      body: {
        type: 'object',
        required: ['banned'],
        properties: { banned: { type: 'boolean' } },
        additionalProperties: false
      }
    }
  }, banUser)

  fastify.patch('/users/:id/premium', {
    schema: {
      body: {
        type: 'object',
        properties: { days: { type: 'integer', minimum: 1, maximum: 365, default: 30 } },
        additionalProperties: false
      }
    }
  }, setPremium)

  fastify.patch('/users/:id/role', {
    schema: {
      body: {
        type: 'object',
        required: ['role'],
        properties: { role: { type: 'string', enum: ['user', 'admin'] } },
        additionalProperties: false
      }
    }
  }, changeUserRole)

  // ─── Movies CRUD ───────────────────────────────────────────────────
  fastify.post('/movies', { schema: createMovieSchema }, createMovie)
  fastify.patch('/movies/:id', { schema: updateMovieSchema }, updateMovie)
  fastify.delete('/movies/:id', deleteMovie)

  // ─── Video Sources ─────────────────────────────────────────────────
  fastify.post('/movies/:id/sources', { schema: addSourceSchema }, addMovieSource)

  // ─── Seasons & Episodes ────────────────────────────────────────────
  fastify.post('/movies/:id/seasons', { schema: addSeasonSchema }, addSeason)
  fastify.post('/seasons/:season_id/episodes', { schema: addEpisodeSchema }, addEpisode)

  // ─── Episode Sources ───────────────────────────────────────────────
  fastify.post('/episodes/:episode_id/sources', { schema: addSourceSchema }, addEpisodeSource)

  // ─── Categories CRUD ───────────────────────────────────────────────
  fastify.post('/categories', {
    schema: {
      body: {
        type: 'object',
        required: ['name', 'slug'],
        properties: {
          name: { type: 'string', minLength: 1, maxLength: 100 },
          slug: { type: 'string', minLength: 1, maxLength: 100, pattern: '^[a-z0-9-]+$' }
        },
        additionalProperties: false
      }
    }
  }, createCategory)

  fastify.patch('/categories/:id', {
    schema: {
      body: {
        type: 'object',
        properties: {
          name: { type: 'string', minLength: 1, maxLength: 100 },
          slug: { type: 'string', minLength: 1, maxLength: 100, pattern: '^[a-z0-9-]+$' }
        },
        additionalProperties: false
      }
    }
  }, updateCategory)

  fastify.delete('/categories/:id', deleteCategory)

  // ─── Countries CRUD ────────────────────────────────────────────────
  fastify.post('/countries', {
    schema: {
      body: {
        type: 'object',
        required: ['name', 'code'],
        properties: {
          name: { type: 'string', minLength: 1, maxLength: 100 },
          code: { type: 'string', minLength: 2, maxLength: 5 }
        },
        additionalProperties: false
      }
    }
  }, createCountry)

  fastify.delete('/countries/:id', deleteCountry)
}
