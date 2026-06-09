import { getCategories, getCountries } from '../controllers/categories.controller.js'

export default async function categoriesRoutes(fastify) {

  // GET /api/categories
  fastify.get('/categories', getCategories)

  // GET /api/countries
  fastify.get('/countries', getCountries)
}
