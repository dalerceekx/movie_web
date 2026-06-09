import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { categoriesApi } from '@/api'
import { MOCK_CATEGORIES } from '@/utils/mockData'
import type { Category } from '@/types'
import toast from 'react-hot-toast'

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      try {
        return await categoriesApi.getAll()
      } catch (e) {
        console.warn("Backend ulanmagan — mock ma'lumot ishlatilmoqda")
        return MOCK_CATEGORIES
      }
    },
    staleTime: 10 * 60 * 1000,
  })
}

export function useCategory(slug: string) {
  return useQuery<Category>({
    queryKey: ['categories', slug],
    queryFn: () => categoriesApi.getBySlug(slug),
    enabled: Boolean(slug),
  })
}

export function useCreateCategory() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: categoriesApi.create,
    onSuccess: () => {
      toast.success('Kategoriya qo\'shildi')
      qc.invalidateQueries({ queryKey: ['categories'] })
    },
  })
}

export function useUpdateCategory() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Parameters<typeof categoriesApi.update>[1] }) =>
      categoriesApi.update(id, payload),
    onSuccess: () => {
      toast.success('Kategoriya yangilandi')
      qc.invalidateQueries({ queryKey: ['categories'] })
    },
  })
}

export function useDeleteCategory() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: categoriesApi.remove,
    onSuccess: () => {
      toast.success('Kategoriya o\'chirildi')
      qc.invalidateQueries({ queryKey: ['categories'] })
    },
  })
}
