import { Link } from 'react-router-dom'
import { Play, Info, ChevronRight, Film } from 'lucide-react'
import { useNewMovies, usePopularMovies, useTopRatedMovies } from '@/hooks/useMovies'
import { useCategories } from '@/hooks/useCategories'
import { MovieSlider } from '@/components/movie/MovieSlider'
import { MovieCard } from '@/components/movie/MovieCard'
import { ROUTES } from '@/utils/constants'
import { resolveImageUrl } from '@/utils/format'

export function HomePage() {
  const { data: newMovies = [], isLoading: newLoading } = useNewMovies(12)
  const { data: popularMovies = [], isLoading: popularLoading } = usePopularMovies(12)
  const { data: topRated = [], isLoading: topLoading } = useTopRatedMovies(10)
  const { data: categories = [] } = useCategories()

  const heroMovie = newMovies[0]

  return (
    <div className="min-h-screen">
      {/* Hero */}
      {heroMovie && (
        <section className="relative h-[60vh] md:h-[80vh] overflow-hidden">
          <div
            className="absolute inset-0 bg-cover bg-center transition-all duration-1000"
            style={{
              backgroundImage: `url(${resolveImageUrl(heroMovie.backdropUrl || heroMovie.posterUrl)})`,
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-dark-950 via-dark-950/70 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-dark-950 via-transparent to-transparent" />
          </div>

          <div className="relative container-app h-full flex items-end pb-12 md:pb-20">
            <div className="max-w-2xl animate-slide-up">
              <div className="flex items-center gap-2 mb-3">
                {heroMovie.categories?.slice(0, 2).map((c) => (
                  <span
                    key={c.id}
                    className="px-2 py-0.5 bg-brand-600/90 text-white text-xs font-semibold rounded uppercase"
                  >
                    {c.name}
                  </span>
                ))}
              </div>
              <h1 className="text-3xl md:text-5xl lg:text-6xl font-black text-white mb-3 text-balance leading-tight">
                {heroMovie.title}
              </h1>
              <p className="text-sm md:text-base text-dark-200 mb-6 line-clamp-3 max-w-xl">
                {heroMovie.description}
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to={ROUTES.WATCH(heroMovie.id)}
                  className="btn-primary text-base px-6 py-3"
                >
                  <Play className="w-5 h-5 fill-white" />
                  Tomosha qilish
                </Link>
                <Link
                  to={ROUTES.MOVIE_DETAIL(heroMovie.id)}
                  className="btn-secondary text-base px-6 py-3 bg-dark-800/80 backdrop-blur"
                >
                  <Info className="w-5 h-5" />
                  Batafsil
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      <div className="container-app py-8 md:py-12 space-y-12">
        {/* Kategoriyalar */}
        {categories.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl md:text-2xl font-bold text-white">Kategoriyalar</h2>
              <Link
                to={ROUTES.CATEGORIES}
                className="text-sm font-medium text-brand-400 hover:text-brand-300 transition flex items-center gap-1"
              >
                Barchasi <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="flex gap-3 overflow-x-auto scrollbar-hide pb-2 -mx-4 px-4">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={ROUTES.CATEGORY(cat.slug)}
                  className="flex-shrink-0 px-5 py-3 bg-dark-900 hover:bg-dark-800 border border-dark-800 hover:border-dark-600 rounded-xl text-white font-medium transition group"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-2xl group-hover:scale-110 transition-transform">
                      {cat.icon}
                    </span>
                    <span>{cat.name}</span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Yangi qo'shilgan */}
        <MovieSlider
          title="Yangi qo'shilgan"
          movies={newMovies}
          isLoading={newLoading}
          href={ROUTES.MOVIES + '?sortBy=newest'}
        />

        {/* Mashhur */}
        <MovieSlider
          title="Mashhur filmlar"
          movies={popularMovies}
          isLoading={popularLoading}
          href={ROUTES.MOVIES + '?sortBy=popular'}
        />

        {/* Top rated */}
        {topRated.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl md:text-2xl font-bold text-white flex items-center gap-2">
                <Film className="w-6 h-6 text-yellow-400" />
                Top 10
              </h2>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-10 gap-3">
              {topRated.slice(0, 10).map((movie, idx) => (
                <Link
                  key={movie.id}
                  to={ROUTES.MOVIE_DETAIL(movie.id)}
                  className="relative group"
                >
                  <div className="aspect-[2/3] rounded-lg overflow-hidden bg-dark-800">
                    <img
                      src={resolveImageUrl(movie.posterUrl)}
                      alt={movie.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute top-1 left-1 w-7 h-7 rounded-full bg-brand-600 flex items-center justify-center text-white text-xs font-black shadow-lg">
                      {idx + 1}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
