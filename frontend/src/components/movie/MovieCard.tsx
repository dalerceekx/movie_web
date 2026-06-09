import { Link } from 'react-router-dom'
import { Heart, Play, Star } from 'lucide-react'
import { useState } from 'react'
import { Rating } from '@/components/ui/Rating'
import { ROUTES } from '@/utils/constants'
import { resolveImageUrl, formatNumber } from '@/utils/format'
import { useAddToFavorites, useRemoveFromFavorites, useFavorites } from '@/hooks/useFavorites'
import { useAuthStore } from '@/store/authStore'
import toast from 'react-hot-toast'
import type { Movie } from '@/types'
import { cn } from '@/utils/cn'

interface MovieCardProps {
  movie: Movie
  className?: string
  showCategory?: boolean
  size?: 'sm' | 'md' | 'lg'
}

const sizeMap = {
  sm: 'text-xs',
  md: 'text-sm',
  lg: 'text-base',
}

export function MovieCard({ movie, className, showCategory = true, size = 'md' }: MovieCardProps) {
  const [isHovered, setIsHovered] = useState(false)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const { data: favorites = [] } = useFavorites()
  const addFav = useAddToFavorites()
  const removeFav = useRemoveFromFavorites()

  const isFavorite = favorites.some((f) => f.id === movie.id)

  const toggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!isAuthenticated) {
      toast.error('Sevimlilarga qo\'shish uchun tizimga kiring')
      return
    }
    if (isFavorite) {
      removeFav.mutate(movie.id)
    } else {
      addFav.mutate(movie.id)
    }
  }

  return (
    <Link
      to={ROUTES.MOVIE_DETAIL(movie.id)}
      className={cn(
        'card-hover group relative overflow-hidden block',
        className
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative aspect-[2/3] bg-dark-800 overflow-hidden">
        <img
          src={resolveImageUrl(movie.posterUrl)}
          alt={movie.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          onError={(e) => {
            ;(e.target as HTMLImageElement).src = '/placeholder-poster.svg'
          }}
        />

        {/* Overlay */}
        <div
          className={cn(
            'absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent',
            'transition-opacity duration-300',
            isHovered ? 'opacity-100' : 'opacity-60'
          )}
        />

        {/* Top badges */}
        <div className="absolute top-2 left-2 right-2 flex items-start justify-between gap-2">
          <div className="flex flex-col gap-1">
            {showCategory && movie.categories?.[0] && (
              <span className="px-2 py-0.5 bg-brand-600 text-white text-[10px] font-semibold rounded uppercase">
                {movie.categories[0].name}
              </span>
            )}
          </div>
          <button
            onClick={toggleFavorite}
            className={cn(
              'p-1.5 rounded-full bg-black/60 backdrop-blur-sm transition-all',
              'hover:bg-black/80 hover:scale-110',
              isFavorite && 'bg-brand-600/90'
            )}
            aria-label={isFavorite ? 'Sevimlilardan o\'chirish' : 'Sevimlilarga qo\'shish'}
          >
            <Heart
              className={cn(
                'w-4 h-4 transition-colors',
                isFavorite ? 'fill-white text-white' : 'text-white'
              )}
            />
          </button>
        </div>

        {/* Play button on hover */}
        <div
          className={cn(
            'absolute inset-0 flex items-center justify-center transition-all duration-300',
            isHovered ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
          )}
        >
          <div className="w-14 h-14 rounded-full bg-brand-600 flex items-center justify-center shadow-2xl shadow-brand-600/50">
            <Play className="w-7 h-7 text-white fill-white ml-0.5" />
          </div>
        </div>

        {/* Bottom info */}
        <div className="absolute bottom-0 left-0 right-0 p-3">
          <div className="flex items-center gap-2 text-[10px] text-dark-300 mb-1">
            <span className="px-1.5 py-0.5 bg-dark-900/80 rounded">
              <Star className="w-3 h-3 inline fill-yellow-400 text-yellow-400 -mt-0.5" /> {movie.rating?.toFixed(1)}
            </span>
            <span>{movie.year}</span>
            {movie.views !== undefined && movie.views > 0 && (
              <span className="ml-auto">{formatNumber(movie.views)}</span>
            )}
          </div>
        </div>
      </div>

      <div className="p-3">
        <h3 className={cn('font-semibold text-white line-clamp-1', sizeMap[size])}>
          {movie.title}
        </h3>
        {movie.categories && movie.categories.length > 0 && (
          <p className="text-[11px] text-dark-500 mt-0.5 line-clamp-1">
            {movie.categories.map((c) => c.name).join(' • ')}
          </p>
        )}
        {size === 'lg' && (
          <div className="mt-2">
            <Rating value={movie.rating} size="sm" />
          </div>
        )}
      </div>
    </Link>
  )
}
