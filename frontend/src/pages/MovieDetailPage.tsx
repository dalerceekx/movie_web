import { Link, useParams } from 'react-router-dom'
import { Play, Heart, Share2, ArrowLeft, Star, Clock, Calendar, Globe } from 'lucide-react'
import { useMovie, useRelatedMovies } from '@/hooks/useMovie'
import { useAddToFavorites, useFavorites, useRemoveFromFavorites } from '@/hooks/useFavorites'
import { useAuthStore } from '@/store/authStore'
import { CommentList } from '@/components/comments/CommentList'
import { MovieSlider } from '@/components/movie/MovieSlider'
import { Rating } from '@/components/ui/Rating'
import { Spinner } from '@/components/ui/Spinner'
import { ROUTES } from '@/utils/constants'
import { resolveImageUrl, formatDuration, formatNumber, timeAgo } from '@/utils/format'
import toast from 'react-hot-toast'

export function MovieDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { data: movie, isLoading } = useMovie(id!)
  const { data: related = [], isLoading: relatedLoading } = useRelatedMovies(id!, 10)
  const { data: favorites = [] } = useFavorites()
  const addFav = useAddToFavorites()
  const removeFav = useRemoveFromFavorites()
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)

  if (isLoading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <Spinner size="xl" />
      </div>
    )
  }

  if (!movie) {
    return (
      <div className="container-app py-20 text-center">
        <p className="text-xl text-white mb-4">Kino topilmadi</p>
        <Link to={ROUTES.MOVIES} className="btn-primary inline-flex">
          Kinolarga qaytish
        </Link>
      </div>
    )
  }

  const isFavorite = favorites.some((f) => f.id === movie.id)

  const toggleFavorite = () => {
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

  const share = () => {
    if (navigator.share) {
      navigator.share({
        title: movie.title,
        text: movie.description,
        url: window.location.href,
      })
    } else {
      navigator.clipboard.writeText(window.location.href)
      toast.success('Havola nusxalandi')
    }
  }

  return (
    <div>
      {/* Hero */}
      <section className="relative h-[60vh] md:h-[80vh] overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(${resolveImageUrl(movie.backdropUrl || movie.posterUrl)})`,
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-dark-950 via-dark-950/80 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-dark-950 via-transparent to-transparent" />
        </div>

        <div className="relative container-app h-full flex flex-col justify-end pb-12">
          <Link
            to={ROUTES.MOVIES}
            className="text-dark-400 hover:text-white inline-flex items-center gap-1 mb-4 text-sm w-fit"
          >
            <ArrowLeft className="w-4 h-4" />
            Orqaga
          </Link>

          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {movie.categories?.map((c) => (
                <Link
                  key={c.id}
                  to={ROUTES.CATEGORY(c.slug)}
                  className="px-2 py-0.5 bg-brand-600/80 text-white text-xs font-semibold rounded hover:bg-brand-600 transition"
                >
                  {c.name}
                </Link>
              ))}
            </div>

            <h1 className="text-3xl md:text-5xl font-black text-white mb-3 text-balance">
              {movie.title}
            </h1>

            <div className="flex flex-wrap items-center gap-3 md:gap-4 text-sm text-dark-300 mb-4">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                <span className="font-semibold text-white">{movie.rating?.toFixed(1)}</span>
              </div>
              {movie.year && (
                <div className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  <span>{movie.year}</span>
                </div>
              )}
              {movie.durationMinutes && (
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  <span>{formatDuration(movie.durationMinutes)}</span>
                </div>
              )}
              {movie.country && (
                <div className="flex items-center gap-1">
                  <Globe className="w-4 h-4" />
                  <span>{movie.country}</span>
                </div>
              )}
              {movie.views !== undefined && movie.views > 0 && (
                <span>{formatNumber(movie.views)} ko'rildi</span>
              )}
            </div>

            <p className="text-base text-dark-200 mb-6 line-clamp-3 max-w-2xl">
              {movie.description}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Link to={ROUTES.WATCH(movie.id)} className="btn-primary text-base px-6 py-3">
                <Play className="w-5 h-5 fill-white" />
                Tomosha qilish
              </Link>
              <button
                onClick={toggleFavorite}
                className={`btn-secondary text-base px-5 py-3 ${
                  isFavorite ? 'bg-brand-600/20 border-brand-600/50' : ''
                }`}
              >
                <Heart className={isFavorite ? 'fill-current' : ''} />
                {isFavorite ? 'Sevimlilarda' : 'Sevimlilarga'}
              </button>
              <button onClick={share} className="btn-secondary text-base px-5 py-3">
                <Share2 className="w-5 h-5" />
                Ulashish
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="container-app py-8 md:py-12 grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8">
        <div className="space-y-8">
          {/* Qo'shimcha ma'lumot */}
          <section className="card p-6">
            <h2 className="text-xl font-bold text-white mb-4">Kino haqida</h2>
            <p className="text-dark-200 leading-relaxed whitespace-pre-wrap">
              {movie.description}
            </p>

            {movie.cast && movie.cast.length > 0 && (
              <div className="mt-6">
                <h3 className="text-sm font-semibold text-dark-300 mb-2">Aktyorlar</h3>
                <div className="flex flex-wrap gap-2">
                  {movie.cast.map((actor, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-dark-800 rounded-full text-sm text-white"
                    >
                      {actor}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {movie.director && (
              <div className="mt-4">
                <h3 className="text-sm font-semibold text-dark-300 mb-1">Rejissyor</h3>
                <p className="text-white">{movie.director}</p>
              </div>
            )}

            {movie.createdAt && (
              <p className="text-xs text-dark-500 mt-4">
                Qo'shilgan: {timeAgo(movie.createdAt)}
              </p>
            )}
          </section>

          <CommentList movie={movie} />
        </div>

        {/* Sidebar */}
        <aside className="space-y-6">
          <div className="card p-5">
            <Rating value={movie.rating} size="lg" />
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-dark-400">Reyting</span>
                <span className="text-white font-semibold">{movie.rating?.toFixed(1)} / 10</span>
              </div>
              {movie.year && (
                <div className="flex justify-between">
                  <span className="text-dark-400">Yil</span>
                  <span className="text-white">{movie.year}</span>
                </div>
              )}
              {movie.durationMinutes && (
                <div className="flex justify-between">
                  <span className="text-dark-400">Davomiyligi</span>
                  <span className="text-white">{formatDuration(movie.durationMinutes)}</span>
                </div>
              )}
              {movie.country && (
                <div className="flex justify-between">
                  <span className="text-dark-400">Mamlakat</span>
                  <span className="text-white">{movie.country}</span>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>

      {/* O'xshash kinolar */}
      {related.length > 0 && (
        <div className="pb-8">
          <MovieSlider
            title="O'xshash kinolar"
            movies={related}
            isLoading={relatedLoading}
          />
        </div>
      )}
    </div>
  )
}
