import { useParams, Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useCategories } from '@/hooks/useCategories'
import { useMovies, useMovieFilters } from '@/hooks/useMovies'
import { MovieGrid } from '@/components/movie/MovieGrid'
import { Pagination } from '@/components/ui/Pagination'
import { Spinner } from '@/components/ui/Spinner'
import { ROUTES } from '@/utils/constants'

export function CategoryPage() {
  const { slug } = useParams<{ slug: string }>()
  const { data: categories = [] } = useCategories()
  const category = categories.find((c) => c.slug === slug)
  const { filters, setPage } = useMovieFilters({ limit: 24, genre: slug })
  const { data, isLoading } = useMovies({ ...filters, genre: slug })

  return (
    <div className="container-app py-8">
      <Link
        to={ROUTES.CATEGORIES}
        className="text-dark-400 hover:text-white inline-flex items-center gap-1 mb-4 text-sm"
      >
        <ArrowLeft className="w-4 h-4" />
        Kategoriyalar
      </Link>

      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-4xl">{category?.icon || '🎬'}</span>
          <h1 className="text-3xl md:text-4xl font-bold text-white">
            {category?.name || slug}
          </h1>
        </div>
        {category?.description && (
          <p className="text-dark-400">{category.description}</p>
        )}
        <p className="text-sm text-dark-500 mt-2">{data?.total ?? 0} ta kino</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner size="xl" />
        </div>
      ) : (
        <>
          <MovieGrid movies={data?.movies || []} />
          {data && data.totalPages > 1 && (
            <div className="mt-8">
              <Pagination
                currentPage={filters.page || 1}
                totalPages={data.totalPages}
                onPageChange={setPage}
              />
            </div>
          )}
        </>
      )}
    </div>
  )
}
