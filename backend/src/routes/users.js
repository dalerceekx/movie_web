import {
  getProfile, updateProfile, changePassword,
  getHistory, updateHistory,
  getFavorites, toggleFavorite,
  getPlaylists, getPlaylistDetail, createPlaylist, deletePlaylist,
  addToPlaylist, removeFromPlaylist
} from '../controllers/users.controller.js'
import {
  updateProfileSchema, changePasswordSchema,
  updateHistorySchema, toggleFavoriteSchema,
  createPlaylistSchema, addToPlaylistSchema,
  paginationSchema
} from '../schemas/user.schema.js'

export default async function userRoutes(fastify) {
  // Barcha user route'lari authenticated
  fastify.addHook('onRequest', fastify.authenticate)

  // ─── Profile ────────────────────────────────────────────────────────
  fastify.get('/profile', getProfile)
  fastify.patch('/profile', { schema: updateProfileSchema }, updateProfile)
  fastify.post('/change-password', { schema: changePasswordSchema }, changePassword)

  // ─── Watch History ──────────────────────────────────────────────────
  fastify.get('/history', { schema: paginationSchema }, getHistory)
  fastify.post('/history', { schema: updateHistorySchema }, updateHistory)

  // ─── Favorites ──────────────────────────────────────────────────────
  fastify.get('/favorites', getFavorites)
  fastify.post('/favorites/toggle', { schema: toggleFavoriteSchema }, toggleFavorite)

  // ─── Playlists ──────────────────────────────────────────────────────
  fastify.get('/playlists', getPlaylists)
  fastify.get('/playlists/:id', {
    schema: {
      params: {
        type: 'object',
        properties: { id: { type: 'string', format: 'uuid' } }
      }
    }
  }, getPlaylistDetail)
  fastify.post('/playlists', { schema: createPlaylistSchema }, createPlaylist)
  fastify.delete('/playlists/:id', {
    schema: {
      params: {
        type: 'object',
        properties: { id: { type: 'string', format: 'uuid' } }
      }
    }
  }, deletePlaylist)
  fastify.post('/playlists/add', { schema: addToPlaylistSchema }, addToPlaylist)
  fastify.delete('/playlists/:id/movies/:movieId', {
    schema: {
      params: {
        type: 'object',
        properties: {
          id:      { type: 'string', format: 'uuid' },
          movieId: { type: 'string', format: 'uuid' }
        }
      }
    }
  }, removeFromPlaylist)
}
