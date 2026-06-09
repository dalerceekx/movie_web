export interface Category {
  id: number
  name: string
  slug: string
  description?: string
  icon?: string
  createdAt?: string
}

export interface CategoryListResponse {
  categories: Category[]
  total: number
}
