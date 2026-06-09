import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useMovie } from '@/hooks/useMovie'
import { VideoPlayer } from '@/components/player/VideoPlayer'
import { streamApi } from '@/api'
import { usersApi } from '@/api'
import { useAuthStore } from '@/store/authStore'
import { Spinner } from '@/components/ui/Spinner'
import { resolveImageUrl } from '@/utils/format'
import { ROUTES } from '@/utils/constants'
import { Rating } from '@/components/ui/Rating'

export function WatchPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { data: movie, isLoading } = useMovie(id!)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const lastUpdateRef = useRef(0)

  useEffect(() => {
    if (movie) {
      document.title = `${movie.title} — Tomosha qilish`
    }
    return () => {
      document.title = 'KinoPlatforma'
    }
  }, [movie])

  const onProgress = (currentTime: number, duration: number) => {
    if (!isAuthenticated || !movie) return
    if (Math.abs(currentTime - lastUpdateRef.current) > 30) {
      lastUpdateRef.current = currentTime
      usersApi.addToHistory(movie.id, currentTime, duration).catch(() => {})
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="xl" />
      </div>
    )
  }

  if (!movie) {
    return (
      <div className="container-app py-20 text-center">
        <p className="text-xl text-white mb-4">Kino topilmadi</p>
        <button onClick={() => navigate(ROUTES.MOVIES)} className="btn-primary">
          Kinolarga qaytish
        </button>
      </div>
    )
  }

  // Real playlist URL; mock kino bo'lsa demo ishlatiladi
  const streamUrl = streamApi.getPlaylistUrl(movie.id)

  return (
    <div className="bg-black min-h-screen">
      <div className="container-app py-4">
        <Link
          to={ROUTES.MOVIE_DETAIL(movie.id)}
          className="inline-flex items-center gap-2 text-dark-300 hover:text-white transition mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          {movie.title}
        </Link>
      </div>

      <div className="container-app grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 pb-12">
        <div>
          <VideoPlayer
            src={streamUrl}
            poster={resolveImageUrl(movie.backdropUrl || movie.posterUrl)}
            autoPlay
            onProgress={onProgress}
            onEnded={() => {
              if (isAuthenticated) {
                usersApi.addToHistory(movie.id, 0, 0).catch(() => {})
              }
            }}
          />

          <div className="mt-4">
            <h1 className="text-2xl font-bold text-white">{movie.title}</h1>
            <div className="flex flex-wrap items-center gap-3 mt-2 text-sm text-dark-300">
              <Rating value={movie.rating} size="sm" />
              <span>{movie.year}</span>
              {movie.categories?.map((c) => (
                <Link
                  key={c.id}
                  to={ROUTES.CATEGORY(c.slug)}
                  className="px-2 py-0.5 bg-dark-800 rounded hover:bg-dark-700 transition"
                >
                  {c.name}
                </Link>
              ))}
            </div>
            <p className="mt-3 text-dark-300">{movie.description}</p>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="card p-4">
            <h3 className="font-semibold text-white mb-2">Kino haqida</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-dark-400">Yil</span>
                <span className="text-white">{movie.year}</span>
              </div>
              {movie.director && (
                <div className="flex justify-between">
                  <span className="text-dark-400">Rejissyor</span>
                  <span className="text-white">{movie.director}</span>
                </div>
              )}
              {movie.cast && movie.cast.length > 0 && (
                <div>
                  <p className="text-dark-400 mb-1">Aktyorlar:</p>
                  <p className="text-white text-sm">{movie.cast.join(', ')}</p>
                </div>
              )}
            </div>
          </div>

          {!isAuthenticated && (
            <div className="card p-4 border-brand-600/30 bg-brand-600/5">
              <p className="text-sm text-dark-200">
                <Link to={ROUTES.LOGIN} className="text-brand-400 hover:underline font-semibold">
                  Tizimga kiring
                </Link>{' '}
                — tarixingiz saqlanishi va sevimlilaringizni kuzatish uchun.
              </p>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}
