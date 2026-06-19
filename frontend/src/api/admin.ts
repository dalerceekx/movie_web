import client from './client'
import type { User, UserListResponse } from '@/types'

export const adminApi = {
  async getUsers(page = 1, limit = 20): Promise<UserListResponse> {
    const { data } = await client.get<UserListResponse>('/admin/users', {
      params: { page, limit },
    })
    return data
  },

  async updateUser(id: number, payload: Partial<User> & { role?: 'user' | 'admin' }): Promise<User> {
    const { data } = await client.patch<User>(`/admin/users/${id}`, payload)
    return data
  },

  async deleteUser(id: number): Promise<void> {
    await client.delete(`/admin/users/${id}`)
  },

  async getStats(): Promise<{
    totalUsers: number
    totalMovies: number
    totalComments: number
    totalViews: number
  }> {
    const { data } = await client.get('/admin/stats')
    return data
  },
}
