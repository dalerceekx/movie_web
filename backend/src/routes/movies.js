import {
  getMovies, getMovie, searchMovies, getTop10, getSeasons, getRecommendations
} from '../controllers/movies.controller.js'
import { movieQuerySchema, searchQuerySchema } from '../schemas/movie.schema.js'

export default async function movieRoutes(fastify) {

  // GET /api/movies?type=movie&category=drama&page=1&limit=20&sort=views
  fastify.get('/', {
    onRequest: [fastify.optionalAuth],
    schema: movieQuerySchema
  }, getMovies)

  // GET /api/movies/search?q=avengers
  fastify.get('/search', { schema: searchQuerySchema }, searchMovies)

  // GET /api/movies/top10
  fastify.get('/top10', getTop10)

  // GET /api/movies/recommendations
  fastify.get('/recommendations', {
    onRequest: [fastify.authenticate]
  }, getRecommendations)

  // GET /api/movies/:id
  fastify.get('/:id', {
    onRequest: [fastify.optionalAuth],
    schema: {
      params: {
        type: 'object',
        properties: { id: { type: 'string', format: 'uuid' } }
      }
    }
  }, getMovie)

  // GET /api/movies/:id/seasons
  fastify.get('/:id/seasons', {
    schema: {
      params: {
        type: 'object',
        properties: { id: { type: 'string', format: 'uuid' } }
      }
    }
  }, getSeasons)
}
