export interface User {
  id: number
  username: string
  email: string
  role: 'user' | 'admin'
  avatarUrl?: string | null
  createdAt?: string
  isPremium?: boolean
}

export interface AuthResponse {
  user: User
  token: string
}

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload {
  fullname: string
  username: string
  email: string
  password: string
  confirmPassword?: string
}

export interface UpdateProfilePayload {
  username?: string
  email?: string
  avatarUrl?: string
  currentPassword?: string
  newPassword?: string
}

export interface UserListResponse {
  users: User[]
  total: number
  page: number
  totalPages: number
}

export interface FavoriteMovie {
  id: number
  title: string
  posterUrl?: string | null
  rating: number
  addedAt: string
}

export interface HistoryEntry {
  movieId: number
  movie: {
    id: number
    title: string
    posterUrl?: string | null
    rating: number
  }
  watchedAt: string
  progress: number
  duration: number
}
