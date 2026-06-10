import client from './client'
import type { Category, CategoryListResponse } from '@/types'

export const categoriesApi = {
  async getAll(): Promise<Category[]> {
    const { data } = await client.get<CategoryListResponse | Category[]>('/categories')
    return Array.isArray(data) ? data : data.categories
  },

  async getBySlug(slug: string): Promise<Category> {
    const { data } = await client.get<Category>(`/categories/${slug}`)
    return data
  },

  async create(payload: { name: string; description?: string; icon?: string }): Promise<Category> {
    const { data } = await client.post<Category>('/admin/categories', payload)
    return data
  },

  async update(
    id: number,
    payload: Partial<{ name: string; description?: string; icon?: string }>
  ): Promise<Category> {
    const { data } = await client.patch<Category>(`/admin/categories/${id}`, payload)
    return data
  },

  async remove(id: number): Promise<void> {
    await client.delete(`/admin/categories/${id}`)
  },
}
