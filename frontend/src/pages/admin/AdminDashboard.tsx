import { Film, Users, MessageCircle, Eye, TrendingUp, Star } from 'lucide-react'
import { useMovies } from '@/hooks/useMovies'
import { useCategories } from '@/hooks/useCategories'
import { Link } from 'react-router-dom'
import { ROUTES } from '@/utils/constants'
import { formatNumber } from '@/utils/format'

export function AdminDashboard() {
  const { data: moviesData, isLoading: moviesLoading } = useMovies({ limit: 5 })
  const { data: categories = [], isLoading: catsLoading } = useCategories()

  const stats = [
    {
      label: 'Jami kinolar',
      value: moviesData?.total ?? 0,
      icon: Film,
      color: 'bg-blue-500/10 text-blue-400',
      trend: '+12%',
    },
    {
      label: 'Foydalanuvchilar',
      value: 0,
      icon: Users,
      color: 'bg-green-500/10 text-green-400',
      trend: '+5%',
    },
    {
      label: 'Izohlar',
      value: 0,
      icon: MessageCircle,
      color: 'bg-purple-500/10 text-purple-400',
      trend: '+24%',
    },
    {
      label: "Ko'rishlar",
      value: 0,
      icon: Eye,
      color: 'bg-yellow-500/10 text-yellow-400',
      trend: '+18%',
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-white">Dashboard</h1>
        <p className="text-dark-400 mt-1">Platforma statistikasi va tezkor harakatlar</p>
      </div>

      {/* Stat kartalar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <div key={stat.label} className="card p-5">
              <div className="flex items-start justify-between">
                <div className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center`}>
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-xs text-green-400 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" />
                  {stat.trend}
                </span>
              </div>
              <p className="mt-3 text-2xl font-bold text-white">
                {formatNumber(stat.value)}
              </p>
              <p className="text-sm text-dark-400">{stat.label}</p>
            </div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* So'nggi kinolar */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">So'nggi kinolar</h2>
            <Link to={ROUTES.ADMIN.MOVIES} className="text-sm text-brand-400 hover:text-brand-300">
              Barchasi →
            </Link>
          </div>
          {!moviesLoading && moviesData?.movies ? (
            <div className="space-y-3">
              {moviesData.movies.slice(0, 5).map((movie) => (
                <Link
                  key={movie.id}
                  to={ROUTES.MOVIE_DETAIL(movie.id)}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-dark-800 transition"
                >
                  <div className="w-12 h-16 bg-dark-800 rounded overflow-hidden flex-shrink-0">
                    {movie.posterUrl && (
                      <img
                        src={movie.posterUrl}
                        alt={movie.title}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{movie.title}</p>
                    <p className="text-xs text-dark-500">
                      {movie.year} • {formatNumber(movie.views ?? 0)} ko'rishlar
                    </p>
                  </div>
                  <div className="flex items-center gap-1 text-xs">
                    <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                    <span className="text-white font-medium">{movie.rating.toFixed(1)}</span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-dark-500 text-sm">Yuklanmoqda...</p>
          )}
        </div>

        {/* Kategoriyalar */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-white">Kategoriyalar</h2>
            <Link
              to={ROUTES.ADMIN.CATEGORIES}
              className="text-sm text-brand-400 hover:text-brand-300"
            >
              Boshqarish →
            </Link>
          </div>
          {!catsLoading ? (
            <div className="grid grid-cols-2 gap-2">
              {categories.slice(0, 8).map((cat) => (
                <Link
                  key={cat.id}
                  to={ROUTES.CATEGORY(cat.slug)}
                  className="flex items-center gap-2 p-3 rounded-lg bg-dark-800 hover:bg-dark-700 transition"
                >
                  <span className="text-xl">{cat.icon}</span>
                  <span className="text-sm font-medium text-white">{cat.name}</span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-dark-500 text-sm">Yuklanmoqda...</p>
          )}
        </div>
      </div>
    </div>
  )
}
