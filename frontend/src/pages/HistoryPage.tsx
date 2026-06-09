import { Link } from 'react-router-dom'
import { History as HistoryIcon, Trash2, Play } from 'lucide-react'
import { useHistory, useClearHistory } from '@/hooks/useFavorites'
import { Spinner } from '@/components/ui/Spinner'
import { Button } from '@/components/ui/Button'
import { ROUTES } from '@/utils/constants'
import { resolveImageUrl, formatTime } from '@/utils/format'

export function HistoryPage() {
  const { data: history = [], isLoading } = useHistory()
  const clear = useClearHistory()

  return (
    <div className="container-app py-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <HistoryIcon className="w-7 h-7 text-brand-500" />
          <h1 className="text-3xl font-bold text-white">Ko'rish tarixi</h1>
          <span className="text-dark-500">({history.length})</span>
        </div>
        {history.length > 0 && (
          <Button
            variant="secondary"
            onClick={() => {
              if (confirm('Tarixni tozalashni xohlaysizmi?')) {
                clear.mutate()
              }
            }}
            leftIcon={<Trash2 className="w-4 h-4" />}
          >
            Tozalash
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner size="xl" />
        </div>
      ) : history.length === 0 ? (
        <div className="text-center py-20">
          <HistoryIcon className="w-16 h-16 mx-auto text-dark-700 mb-4" />
          <p className="text-xl text-white mb-2">Tarix bo'sh</p>
          <p className="text-dark-400 mb-6">Biror kino ko'ring — bu yerda saqlanadi</p>
          <Link to={ROUTES.MOVIES} className="btn-primary inline-flex">
            Kinolarni ko'rish
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map((entry) => {
            const progressPercent = entry.duration > 0 ? (entry.progress / entry.duration) * 100 : 0
            return (
              <Link
                key={`${entry.movieId}-${entry.watchedAt}`}
                to={ROUTES.WATCH(entry.movieId)}
                className="card-hover flex items-center gap-3 p-3 group"
              >
                <div className="relative w-32 sm:w-40 aspect-video bg-dark-800 rounded overflow-hidden flex-shrink-0">
                  {entry.movie.posterUrl && (
                    <img
                      src={resolveImageUrl(entry.movie.posterUrl)}
                      alt={entry.movie.title}
                      className="w-full h-full object-cover"
                    />
                  )}
                  <div className="absolute inset-0 bg-black/40 group-hover:bg-black/60 transition flex items-center justify-center">
                    <Play className="w-8 h-8 text-white fill-white" />
                  </div>
                  {/* Progress bar */}
                  {progressPercent > 0 && (
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-dark-700">
                      <div
                        className="h-full bg-brand-500"
                        style={{ width: `${Math.min(progressPercent, 100)}%` }}
                      />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-white line-clamp-1">{entry.movie.title}</h3>
                  <p className="text-xs text-dark-500 mt-1">
                    {new Date(entry.watchedAt).toLocaleString('uz-UZ')}
                  </p>
                  {entry.duration > 0 && entry.progress > 0 && (
                    <p className="text-xs text-dark-400 mt-1">
                      {formatTime(entry.progress)} / {formatTime(entry.duration)}
                    </p>
                  )}
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
