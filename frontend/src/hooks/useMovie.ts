import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { moviesApi } from '@/api'
import { MOCK_MOVIES } from '@/utils/mockData'
import type { CreateMoviePayload, UpdateMoviePayload } from '@/types'
import toast from 'react-hot-toast'

export function useMovie(id: number | string) {
  return useQuery({
    queryKey: ['movie', id],
    queryFn: async () => {
      try {
        return await moviesApi.getById(id)
      } catch {
        const found = MOCK_MOVIES.find((m) => m.id === Number(id) || m.slug === id)
        if (!found) throw new Error('Kino topilmadi')
        return found
      }
    },
    enabled: Boolean(id),
    staleTime: 5 * 60 * 1000,
  })
}

export function useRelatedMovies(movieId: number | string, limit = 6) {
  return useQuery({
    queryKey: ['movie', movieId, 'related'],
    queryFn: async () => {
      try {
        return await moviesApi.getRelated(movieId, limit)
      } catch {
        // Mock: shu janrdan boshqa kinolarni tavsiya qilamiz
        const movie = MOCK_MOVIES.find((m) => m.id === Number(movieId))
        if (!movie) return MOCK_MOVIES.slice(0, limit)
        return MOCK_MOVIES.filter((m) => m.id !== movie.id).slice(0, limit)
      }
    },
    enabled: Boolean(movieId),
    staleTime: 10 * 60 * 1000,
  })
}

export function useCreateMovie() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateMoviePayload) => moviesApi.create(payload),
    onSuccess: () => {
      toast.success('Kino qo\'shildi')
      qc.invalidateQueries({ queryKey: ['movies'] })
    },
  })
}

export function useUpdateMovie() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: number | string; payload: UpdateMoviePayload }) =>
      moviesApi.update(id, payload),
    onSuccess: () => {
      toast.success('Kino yangilandi')
      qc.invalidateQueries({ queryKey: ['movies'] })
      qc.invalidateQueries({ queryKey: ['movie'] })
    },
  })
}

export function useDeleteMovie() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: number | string) => moviesApi.remove(id),
    onSuccess: () => {
      toast.success('Kino o\'chirildi')
      qc.invalidateQueries({ queryKey: ['movies'] })
    },
  })
}
