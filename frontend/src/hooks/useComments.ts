import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { commentsApi } from '@/api'
import type { CreateCommentPayload, UpdateCommentPayload } from '@/types'
import toast from 'react-hot-toast'

export function useComments(movieId: number | string, page = 1, limit = 20) {
  return useQuery({
    queryKey: ['comments', movieId, page, limit],
    queryFn: () => commentsApi.getByMovie(movieId, page, limit),
    enabled: Boolean(movieId),
    staleTime: 30 * 1000,
  })
}

export function useCreateComment(movieId: number | string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: CreateCommentPayload) => commentsApi.create(movieId, payload),
    onSuccess: () => {
      toast.success('Izohingiz qo\'shildi')
      qc.invalidateQueries({ queryKey: ['comments', movieId] })
    },
    onError: () => {
      toast.error('Izohni yuborib bo\'lmadi')
    },
  })
}

export function useUpdateComment(movieId: number | string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateCommentPayload }) =>
      commentsApi.update(movieId, id, payload),
    onSuccess: () => {
      toast.success('Izoh yangilandi')
      qc.invalidateQueries({ queryKey: ['comments', movieId] })
    },
  })
}

export function useDeleteComment(movieId: number | string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (commentId: number) => commentsApi.remove(movieId, commentId),
    onSuccess: () => {
      toast.success("Izoh o'chirildi")
      qc.invalidateQueries({ queryKey: ['comments', movieId] })
    },
  })
}
