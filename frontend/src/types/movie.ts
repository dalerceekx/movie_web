export interface Movie {
  id: number
  title: string
  slug?: string
  description: string
  posterUrl?: string | null
  backdropUrl?: string | null
  trailerUrl?: string | null
  rating: number
  year: number
  durationMinutes: number
  country?: string
  director?: string
  cast?: string[]
  categories?: { id: number; name: string; slug: string }[]
  views?: number
  isPremium?: boolean
  isPublished?: boolean
  createdAt?: string
  updatedAt?: string
}

export interface MovieListResponse {
  movies: Movie[]
  total: number
  page: number
  totalPages: number
  limit: number
}

export interface MovieFilters {
  page?: number
  limit?: number
  search?: string
  category?: string
  genre?: string
  year?: number
  minRating?: number
  sortBy?: 'newest' | 'popular' | 'rating' | 'title'
  order?: 'asc' | 'desc'
}

export interface CreateMoviePayload {
  title: string
  description: string
  posterUrl?: string
  backdropUrl?: string
  trailerUrl?: string
  year: number
  durationMinutes: number
  country?: string
  director?: string
  cast?: string[]
  categoryIds?: number[]
  isPremium?: boolean
  isPublished?: boolean
}

export type UpdateMoviePayload = Partial<CreateMoviePayload>
