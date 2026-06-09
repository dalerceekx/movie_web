import { useSearchParams } from 'react-router-dom'
import { useMovies, useMovieFilters } from '@/hooks/useMovies'
import { useCategories } from '@/hooks/useCategories'
import { MovieGrid } from '@/components/movie/MovieGrid'
import { MovieFilters } from '@/components/movie/MovieFilters'
import { Pagination } from '@/components/ui/Pagination'
import { Button } from '@/components/ui/Button'
import { X } from 'lucide-react'
import { SORT_OPTIONS } from '@/utils/constants'

export function MoviesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialSort = (searchParams.get('sortBy') as 'newest' | 'popular' | 'rating' | 'title') || 'newest'
  const initialGenre = searchParams.get('genre') || undefined

  const { filters, updateFilter, setPage, setFilters } = useMovieFilters({
    limit: 24,
    sortBy: initialSort,
    genre: initialGenre,
  })

  const { data, isLoading } = useMovies(filters)
  const { data: categories = [] } = useCategories()

  const onFiltersChange = (newFilters: typeof filters) => {
    setFilters(newFilters)
    const params = new URLSearchParams()
    if (newFilters.sortBy) params.set('sortBy', newFilters.sortBy)
    if (newFilters.genre) params.set('genre', newFilters.genre)
    setSearchParams(params)
  }

  return (
    <div className="container-app py-6 md:py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white">Barcha kinolar</h1>
          <p className="text-dark-400 text-sm mt-1">
            {data?.total ?? 0} ta kino topildi
          </p>
        </div>
        <select
          value={filters.sortBy || 'newest'}
          onChange={(e) => {
            const v = e.target.value as 'newest' | 'popular' | 'rating' | 'title'
            updateFilter('sortBy', v)
            const params = new URLSearchParams(searchParams)
            params.set('sortBy', v)
            setSearchParams(params)
          }}
          className="input max-w-[200px]"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6">
        <MovieFilters
          filters={filters}
          onChange={onFiltersChange}
          categories={categories}
        />

        <div className="min-w-0">
          {data && data.movies.length > 0 && (
            <div className="mb-4 flex flex-wrap items-center gap-2">
              {filters.genre && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => onFiltersChange({ ...filters, genre: undefined, page: 1 })}
                  rightIcon={<X className="w-3 h-3" />}
                >
                  {categories.find((c) => c.slug === filters.genre)?.name}
                </Button>
              )}
              {filters.year && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => onFiltersChange({ ...filters, year: undefined, page: 1 })}
                  rightIcon={<X className="w-3 h-3" />}
                >
                  {filters.year}
                </Button>
              )}
            </div>
          )}

          <MovieGrid
            movies={data?.movies || []}
            isLoading={isLoading}
            emptyMessage="Tanlangan filtrlar bo'yicha hech narsa topilmadi"
          />

          {data && data.totalPages > 1 && (
            <div className="mt-8">
              <Pagination
                currentPage={filters.page || 1}
                totalPages={data.totalPages}
                onPageChange={setPage}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
