import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { usersApi } from '@/api'
import toast from 'react-hot-toast'

export function useProfile() {
  return useQuery({
    queryKey: ['users', 'profile'],
    queryFn: () => usersApi.getProfile(),
    staleTime: 5 * 60 * 1000,
  })
}

export function useUpdateProfile() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: usersApi.updateProfile,
    onSuccess: (data) => {
      toast.success('Profil yangilandi')
      qc.setQueryData(['users', 'profile'], data)
    },
    onError: () => {
      toast.error('Profilni yangilab bo\'lmadi')
    },
  })
}

export function useFavorites() {
  return useQuery({
    queryKey: ['users', 'favorites'],
    queryFn: async () => {
      try {
        return await usersApi.getFavorites()
      } catch {
        return []
      }
    },
    staleTime: 30 * 1000,
  })
}

export function useAddToFavorites() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (movieId: number) => usersApi.addToFavorites(movieId),
    onSuccess: () => {
      toast.success('Sevimlilarga qo\'shildi')
      qc.invalidateQueries({ queryKey: ['users', 'favorites'] })
    },
  })
}

export function useRemoveFromFavorites() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (movieId: number) => usersApi.removeFromFavorites(movieId),
    onSuccess: () => {
      toast.success('Sevimlilardan o\'chirildi')
      qc.invalidateQueries({ queryKey: ['users', 'favorites'] })
    },
  })
}

export function useHistory() {
  return useQuery({
    queryKey: ['users', 'history'],
    queryFn: async () => {
      try {
        return await usersApi.getHistory()
      } catch {
        return []
      }
    },
    staleTime: 30 * 1000,
  })
}

export function useClearHistory() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => usersApi.clearHistory(),
    onSuccess: () => {
      toast.success('Tarix tozalandi')
      qc.invalidateQueries({ queryKey: ['users', 'history'] })
    },
  })
}
