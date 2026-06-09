export interface ApiError {
  error: string
  message: string
  details?: unknown
  statusCode?: number
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  totalPages: number
  limit: number
}
