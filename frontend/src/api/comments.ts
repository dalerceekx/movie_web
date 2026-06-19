import client from './client'
import type {
  Comment,
  CommentListResponse,
  CreateCommentPayload,
  UpdateCommentPayload,
} from '@/types'

export const commentsApi = {
  async getByMovie(
    movieId: number | string,
    page = 1,
    limit = 20
  ): Promise<CommentListResponse> {
    const { data } = await client.get<CommentListResponse>(`/movies/${movieId}/comments`, {
      params: { page, limit },
    })
    return data
  },

  async create(movieId: number | string, payload: CreateCommentPayload): Promise<Comment> {
    const { data } = await client.post<Comment>(`/movies/${movieId}/comments`, payload)
    return data
  },

  async update(
    movieId: number | string,
    commentId: number,
    payload: UpdateCommentPayload
  ): Promise<Comment> {
    const { data } = await client.patch<Comment>(`/movies/${movieId}/comments/${commentId}`, payload)
    return data
  },

  async remove(movieId: number | string, commentId: number): Promise<void> {
    await client.delete(`/movies/${movieId}/comments/${commentId}`)
  },
}
