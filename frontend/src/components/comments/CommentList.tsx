import { useState } from 'react'
import { useComments } from '@/hooks/useComments'
import { useAuthStore } from '@/store/authStore'
import { CommentListItem } from './CommentForm'
import { CommentForm } from './CommentForm'
import { Pagination } from '@/components/ui/Pagination'
import { Spinner } from '@/components/ui/Spinner'
import { MessageSquare } from 'lucide-react'
import type { Movie } from '@/types'

interface CommentListProps {
  movie: Movie
}

export function CommentList({ movie }: CommentListProps) {
  const [page, setPage] = useState(1)
  const limit = 10
  const { data, isLoading } = useComments(movie.id, page, limit)
  const user = useAuthStore((s) => s.user)

  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2">
        <MessageSquare className="w-5 h-5 text-dark-400" />
        <h3 className="text-xl font-semibold text-white">Izohlar</h3>
        {data && (
          <span className="text-sm text-dark-500">({data.total})</span>
        )}
      </div>

      <CommentForm movieId={movie.id} />

      {isLoading ? (
        <div className="flex justify-center py-8">
          <Spinner size="lg" />
        </div>
      ) : data && data.comments.length > 0 ? (
        <>
          <div className="space-y-3">
            {data.comments.map((comment) => (
              <CommentListItem
                key={comment.id}
                comment={comment}
                movieId={movie.id}
                currentUserId={user?.id}
              />
            ))}
          </div>
          {data.totalPages > 1 && (
            <Pagination
              currentPage={page}
              totalPages={data.totalPages}
              onPageChange={setPage}
            />
          )}
        </>
      ) : (
        <div className="text-center py-8 text-dark-500">
          Hozircha izohlar yo'q. Birinchi bo'lib izoh qoldiring!
        </div>
      )}
    </section>
  )
}
