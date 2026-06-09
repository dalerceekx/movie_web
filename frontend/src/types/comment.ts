export interface Comment {
  id: number
  movieId: number
  user: {
    id: number
    username: string
    avatarUrl?: string | null
  }
  text: string
  rating?: number
  createdAt: string
  updatedAt?: string
}

export interface CommentListResponse {
  comments: Comment[]
  total: number
  page: number
  totalPages: number
}

export interface CreateCommentPayload {
  text: string
  rating?: number
}

export interface UpdateCommentPayload {
  text?: string
  rating?: number
}
