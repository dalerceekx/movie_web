import { useState } from 'react'
import { useCreateComment, useDeleteComment } from '@/hooks/useComments'
import { useAuthStore } from '@/store/authStore'
import { Button } from '@/components/ui/Button'
import { Rating } from '@/components/ui/Rating'
import { MessageSquare, Star } from 'lucide-react'
import { cn } from '@/utils/cn'

interface CommentFormProps {
  movieId: number | string
}

export function CommentForm({ movieId }: CommentFormProps) {
  const [text, setText] = useState('')
  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const create = useCreateComment(movieId)

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return
    create.mutate(
      { text: text.trim(), rating: rating || undefined },
      {
        onSuccess: () => {
          setText('')
          setRating(0)
        },
      }
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="p-4 bg-dark-900 border border-dark-800 rounded-xl text-center">
        <MessageSquare className="w-8 h-8 mx-auto mb-2 text-dark-500" />
        <p className="text-sm text-dark-400">
          Izoh qoldirish uchun tizimga kiring
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} className="p-4 bg-dark-900 border border-dark-800 rounded-xl">
      <h4 className="font-semibold text-white mb-3">Izoh qoldiring</h4>

      <div className="mb-3">
        <label className="block text-sm text-dark-300 mb-1.5">Baho</label>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((i) => {
            const active = i <= (hoverRating || rating)
            return (
              <button
                key={i}
                type="button"
                onClick={() => setRating(i)}
                onMouseEnter={() => setHoverRating(i)}
                onMouseLeave={() => setHoverRating(0)}
                className="p-0.5 transition-transform hover:scale-110"
              >
                <Star
                  className={cn(
                    'w-6 h-6',
                    active ? 'fill-yellow-400 text-yellow-400' : 'text-dark-600'
                  )}
                />
              </button>
            )
          })}
          {rating > 0 && (
            <span className="ml-2 text-sm text-dark-300">
              <Rating value={rating * 2} max={10} size="sm" showValue={false} /> {rating}/5
            </span>
          )}
        </div>
      </div>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Fikringizni yozing..."
        rows={3}
        maxLength={1000}
        className="input resize-none"
        required
      />

      <div className="flex items-center justify-between mt-3">
        <span className="text-xs text-dark-500">{text.length}/1000</span>
        <Button
          type="submit"
          isLoading={create.isPending}
          disabled={!text.trim()}
          size="sm"
        >
          Yuborish
        </Button>
      </div>
    </form>
  )
}

interface CommentListItemProps {
  comment: {
    id: number
    text: string
    rating?: number
    createdAt: string
    user: { id: number; username: string; avatarUrl?: string | null }
  }
  movieId: number | string
  currentUserId?: number
}

export function CommentListItem({ comment, movieId, currentUserId }: CommentListItemProps) {
  const del = useDeleteComment(movieId)
  const isOwn = currentUserId === comment.user.id

  return (
    <div className="p-4 bg-dark-900 border border-dark-800 rounded-xl">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-brand-600 flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
          {comment.user.username.charAt(0).toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="font-semibold text-white text-sm">{comment.user.username}</p>
              <p className="text-xs text-dark-500">
                {new Date(comment.createdAt).toLocaleDateString('uz-UZ')}
              </p>
            </div>
            {comment.rating !== undefined && comment.rating > 0 && (
              <Rating value={comment.rating} max={5} size="sm" showValue />
            )}
          </div>
          <p className="mt-2 text-sm text-dark-200 whitespace-pre-wrap break-words">
            {comment.text}
          </p>
          {isOwn && (
            <div className="mt-2 flex gap-2">
              <button
                onClick={() => {
                  if (confirm("Izohni o'chirishni xohlaysizmi?")) {
                    del.mutate(comment.id)
                  }
                }}
                className="text-xs text-red-400 hover:text-red-300 transition"
              >
                O'chirish
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
