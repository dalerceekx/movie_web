import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { moviesApi } from '@/api'
import { MOCK_MOVIES } from '@/utils/mockData'
import type { MovieFilters, MovieListResponse } from '@/types'

/**
 * Kino ro'yxatini olish (fallback bilan)
 */
export function useMovies(filters: MovieFilters = {}) {
  return useQuery<MovieListResponse>({
    queryKey: ['movies', filters],
    queryFn: async () => {
      try {
        return await moviesApi.getAll(filters)
      } catch (e) {
        console.warn('Backend ulanmagan — mock ma\'lumot ishlatilmoqda')
        const movies = [...MOCK_MOVIES]
        // Filtrlash (mock)
        let filtered = movies
        if (filters.search) {
          const q = filters.search.toLowerCase()
          filtered = filtered.filter(
            (m) => m.title.toLowerCase().includes(q) || m.description.toLowerCase().includes(q)
          )
        }
        if (filters.genre) {
          filtered = filtered.filter((m) =>
            m.categories?.some((c) => c.slug === filters.genre)
          )
        }
        if (filters.year) {
          filtered = filtered.filter((m) => m.year === filters.year)
        }
        if (filters.minRating) {
          filtered = filtered.filter((m) => m.rating >= filters.minRating!)
        }
        // Sortlash
        if (filters.sortBy === 'rating') {
          filtered.sort((a, b) => b.rating - a.rating)
        } else if (filters.sortBy === 'popular') {
          filtered.sort((a, b) => (b.views || 0) - (a.views || 0))
        } else if (filters.sortBy === 'title') {
          filtered.sort((a, b) => a.title.localeCompare(b.title))
        } else {
          filtered.sort((a, b) => b.id - a.id)
        }
        const page = filters.page || 1
        const limit = filters.limit || 20
        const start = (page - 1) * limit
        return {
          movies: filtered.slice(start, start + limit),
          total: filtered.length,
          page,
          totalPages: Math.ceil(filtered.length / limit),
          limit,
        }
      }
    },
    staleTime: 30 * 1000,
  })
}

/**
 * Yangi kinolar
 */
export function useNewMovies(limit = 10) {
  return useQuery({
    queryKey: ['movies', 'new', limit],
    queryFn: async () => {
      try {
        return await moviesApi.getNew(limit)
      } catch {
        return MOCK_MOVIES.slice(0, limit)
      }
    },
    staleTime: 5 * 60 * 1000,
  })
}

/**
 * Mashhur kinolar
 */
export function usePopularMovies(limit = 10) {
  return useQuery({
    queryKey: ['movies', 'popular', limit],
    queryFn: async () => {
      try {
        return await moviesApi.getPopular(limit)
      } catch {
        return [...MOCK_MOVIES].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, limit)
      }
    },
    staleTime: 5 * 60 * 1000,
  })
}

/**
 * Top reyting kinolar
 */
export function useTopRatedMovies(limit = 10) {
  return useQuery({
    queryKey: ['movies', 'top-rated', limit],
    queryFn: async () => {
      try {
        return await moviesApi.getTopRated(limit)
      } catch {
        return [...MOCK_MOVIES].sort((a, b) => b.rating - a.rating).slice(0, limit)
      }
    },
    staleTime: 5 * 60 * 1000,
  })
}

/**
 * Kino qidirish (debounced)
 */
export function useMovieSearch(query: string, enabled = true) {
  return useQuery({
    queryKey: ['movies', 'search', query],
    queryFn: async () => {
      if (!query.trim()) return []
      try {
        return await moviesApi.search(query)
      } catch {
        const q = query.toLowerCase()
        return MOCK_MOVIES.filter(
          (m) => m.title.toLowerCase().includes(q) || m.description.toLowerCase().includes(q)
        )
      }
    },
    enabled: enabled && query.length >= 2,
    staleTime: 60 * 1000,
  })
}

/**
 * Filter hook — sahifada filter holatini saqlash
 */
export function useMovieFilters(initial: MovieFilters = {}) {
  const [filters, setFilters] = useState<MovieFilters>(initial)
  const updateFilter = <K extends keyof MovieFilters>(key: K, value: MovieFilters[K]) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }))
  }
  const resetFilters = () => setFilters({ page: 1, limit: initial.limit || 20 })
  const setPage = (page: number) => setFilters((prev) => ({ ...prev, page }))
  return { filters, updateFilter, resetFilters, setPage, setFilters }
}
