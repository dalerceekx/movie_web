import {
  getMovies, getMovie, getMovieBySlug, searchMovies, getTop10, getSeasons, getRecommendations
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
    onRequest: [fastify.optionalAuth]
  }, getMovie)

  // GET /api/movies/slug/:slug
  fastify.get('/slug/:slug', {
    onRequest: [fastify.optionalAuth]
  }, getMovieBySlug)

  // GET /api/movies/:id/seasons
  fastify.get('/:id/seasons', getSeasons)
}
