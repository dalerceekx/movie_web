import { MovieCard } from './MovieCard'
import { MovieGridSkeleton } from '@/components/ui/Skeleton'
import { cn } from '@/utils/cn'
import type { Movie } from '@/types'

interface MovieGridProps {
  movies: Movie[]
  isLoading?: boolean
  className?: string
  emptyMessage?: string
}

export function MovieGrid({ movies, isLoading, className, emptyMessage = 'Kinolar topilmadi' }: MovieGridProps) {
  if (isLoading) {
    return <MovieGridSkeleton count={12} />
  }

  if (movies.length === 0) {
    return (
      <div className={cn('py-20 text-center', className)}>
        <p className="text-dark-400 text-lg">{emptyMessage}</p>
      </div>
    )
  }

  return (
    <div
      className={cn(
        'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 md:gap-4',
        className
      )}
    >
      {movies.map((movie) => (
        <MovieCard key={movie.id} movie={movie} />
      ))}
    </div>
  )
}
