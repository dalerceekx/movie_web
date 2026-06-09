import { Link } from 'react-router-dom'
import { Heart, Film } from 'lucide-react'
import { useFavorites } from '@/hooks/useFavorites'
import { Spinner } from '@/components/ui/Spinner'
import { ROUTES } from '@/utils/constants'
import { resolveImageUrl } from '@/utils/format'

export function FavoritesPage() {
  const { data: favorites = [], isLoading } = useFavorites()

  return (
    <div className="container-app py-8">
      <div className="flex items-center gap-3 mb-8">
        <Heart className="w-7 h-7 text-brand-500 fill-brand-500" />
        <h1 className="text-3xl font-bold text-white">Sevimlilar</h1>
        <span className="text-dark-500">({favorites.length})</span>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner size="xl" />
        </div>
      ) : favorites.length === 0 ? (
        <div className="text-center py-20">
          <Heart className="w-16 h-16 mx-auto text-dark-700 mb-4" />
          <p className="text-xl text-white mb-2">Sevimlilar bo'sh</p>
          <p className="text-dark-400 mb-6">
            Kinolarni ko'rib chiqing va sevimlilarga qo'shing
          </p>
          <Link to={ROUTES.MOVIES} className="btn-primary inline-flex">
            Kinolarni ko'rish
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {favorites.map((fav) => (
            <Link
              key={fav.id}
              to={ROUTES.MOVIE_DETAIL(fav.id)}
              className="card-hover overflow-hidden block group"
            >
              <div className="aspect-[2/3] bg-dark-800">
                {fav.posterUrl ? (
                  <img
                    src={resolveImageUrl(fav.posterUrl)}
                    alt={fav.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Film className="w-12 h-12 text-dark-600" />
                  </div>
                )}
              </div>
              <div className="p-3">
                <h3 className="font-semibold text-white text-sm line-clamp-1">
                  {fav.title}
                </h3>
                <p className="text-xs text-dark-500 mt-1">
                  Qo'shilgan: {new Date(fav.addedAt).toLocaleDateString('uz-UZ')}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
