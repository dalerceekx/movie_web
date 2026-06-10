import client from './client'
import type { FavoriteMovie, HistoryEntry, UpdateProfilePayload, User } from '@/types'

export const usersApi = {
  async getProfile(): Promise<User> {
    const { data } = await client.get<User>('/users/profile')
    return data
  },

  async updateProfile(payload: UpdateProfilePayload): Promise<User> {
    const { data } = await client.patch<User>('/users/profile', payload)
    return data
  },

  async getFavorites(): Promise<FavoriteMovie[]> {
    const { data } = await client.get<any>('/users/favorites')
    return Array.isArray(data) ? data : data.data || []
  },

  async addToFavorites(movieId: string | number): Promise<void> {
    await client.post('/users/favorites/toggle', { movie_id: movieId })
  },

  async removeFromFavorites(movieId: string | number): Promise<void> {
    await client.post('/users/favorites/toggle', { movie_id: movieId })
  },

  async getHistory(): Promise<HistoryEntry[]> {
    const { data } = await client.get<HistoryEntry[] | { history: HistoryEntry[] }>(
      '/users/history'
    )
    return Array.isArray(data) ? data : data.history
  },

  async addToHistory(movieId: string | number, progress: number, duration: number): Promise<void> {
    await client.post('/users/history', { movie_id: movieId, current_time: Math.floor(progress) })
  },

  async clearHistory(): Promise<void> {
    await client.delete('/users/history')
  },
}
