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
    const { data } = await client.get<FavoriteMovie[] | { favorites: FavoriteMovie[] }>(
      '/users/favorites'
    )
    return Array.isArray(data) ? data : data.favorites
  },

  async addToFavorites(movieId: number): Promise<void> {
    await client.post('/users/favorites', { movieId })
  },

  async removeFromFavorites(movieId: number): Promise<void> {
    await client.delete(`/users/favorites/${movieId}`)
  },

  async getHistory(): Promise<HistoryEntry[]> {
    const { data } = await client.get<HistoryEntry[] | { history: HistoryEntry[] }>(
      '/users/history'
    )
    return Array.isArray(data) ? data : data.history
  },

  async addToHistory(movieId: number, progress: number, duration: number): Promise<void> {
    await client.post('/users/history', { movieId, progress, duration })
  },

  async clearHistory(): Promise<void> {
    await client.delete('/users/history')
  },
}
