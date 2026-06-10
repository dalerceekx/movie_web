import client from './client'
import type {
  CreateMoviePayload,
  Movie,
  MovieFilters,
  MovieListResponse,
  UpdateMoviePayload,
} from '@/types'

const mapMovie = (m: any): Movie => ({
  ...m,
  posterUrl: m.posterUrl || m.poster,
  year: m.year || m.release_year,
  durationMinutes: m.durationMinutes || m.duration,
  rating: m.rating || m.imdb_rating,
})

export const moviesApi = {
  async getAll(filters: MovieFilters = {}): Promise<MovieListResponse> {
    const { data } = await client.get<any>('/movies', { params: filters })
    const limit = data.limit || 20
    const movies = (data.data || []).map(mapMovie)
    return {
      movies,
      total: data.total || 0,
      page: data.page || 1,
      limit,
      totalPages: Math.ceil((data.total || 0) / limit) || 1,
    }
  },

  async getById(id: number | string): Promise<Movie> {
    const { data } = await client.get<any>(`/movies/${id}`)
    return mapMovie(data)
  },

  async getBySlug(slug: string): Promise<Movie> {
    // Aslida backendda /slug/:slug bo'lmasa xato bo'ladi, lekin ko'ramiz
    const { data } = await client.get<any>(`/movies/slug/${slug}`)
    return mapMovie(data)
  },

  async getNew(limit = 10): Promise<Movie[]> {
    const { data } = await client.get<any>('/movies', {
      params: { limit, sort: 'created_at', order: 'desc' },
    })
    return (data.data || []).map(mapMovie)
  },

  async getPopular(limit = 10): Promise<Movie[]> {
    const { data } = await client.get<any>('/movies', {
      params: { limit, sort: 'views', order: 'desc' },
    })
    return (data.data || []).map(mapMovie)
  },

  async getTopRated(limit = 10): Promise<Movie[]> {
    const { data } = await client.get<any>('/movies', {
      params: { limit, sort: 'rating', order: 'desc' },
    })
    return (data.data || []).map(mapMovie)
  },

  async search(query: string, limit = 20): Promise<Movie[]> {
    const { data } = await client.get<any>('/movies/search', {
      params: { q: query, limit },
    })
    return (Array.isArray(data) ? data : data.data || []).map(mapMovie)
  },

  async getByCategory(categorySlug: string, filters: MovieFilters = {}): Promise<MovieListResponse> {
    const { data } = await client.get<any>('/movies', {
      params: { ...filters, category: categorySlug },
    })
    const limit = data.limit || 20
    const movies = (data.data || []).map(mapMovie)
    return {
      movies,
      total: data.total || 0,
      page: data.page || 1,
      limit,
      totalPages: Math.ceil((data.total || 0) / limit) || 1,
    }
  },

  async getRelated(movieId: number | string, limit = 6): Promise<Movie[]> {
    // Backendda /related yo'q bo'lsa, top10 dan olamiz
    try {
      const { data } = await client.get<any>(`/movies/top10`, {
        params: { limit },
      })
      return (Array.isArray(data) ? data : data.data || []).map(mapMovie)
    } catch {
      return []
    }
  },

  async create(payload: CreateMoviePayload): Promise<Movie> {
    const { data } = await client.post<any>('/admin/movies', payload)
    return mapMovie(data)
  },

  async update(id: number | string, payload: UpdateMoviePayload): Promise<Movie> {
    const { data } = await client.patch<any>(`/admin/movies/${id}`, payload)
    return mapMovie(data)
  },

  async remove(id: number | string): Promise<void> {
    await client.delete(`/admin/movies/${id}`)
  },
}
