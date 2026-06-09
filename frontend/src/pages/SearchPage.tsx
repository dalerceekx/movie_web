import { useSearchParams, Link } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { Search } from 'lucide-react'
import { useMovieSearch } from '@/hooks/useMovies'
import { MovieGrid } from '@/components/movie/MovieGrid'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Spinner } from '@/components/ui/Spinner'
import { ROUTES } from '@/utils/constants'

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialQuery = searchParams.get('q') || ''
  const [inputValue, setInputValue] = useState(initialQuery)
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery)

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(inputValue), 300)
    return () => clearTimeout(t)
  }, [inputValue])

  useEffect(() => {
    setInputValue(initialQuery)
  }, [initialQuery])

  const { data: results = [], isLoading } = useMovieSearch(debouncedQuery)

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSearchParams({ q: inputValue })
  }

  return (
    <div className="container-app py-8">
      <h1 className="text-3xl font-bold text-white mb-6">Qidiruv</h1>

      <form onSubmit={onSubmit} className="mb-8 max-w-2xl">
        <Input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Kino nomi, tavsifi, aktyor..."
          leftIcon={<Search className="w-4 h-4" />}
          autoFocus
        />
      </form>

      {debouncedQuery.length < 2 ? (
        <div className="text-center py-12 text-dark-500">
          <Search className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>Kamida 2 ta belgi kiriting</p>
        </div>
      ) : isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner size="xl" />
        </div>
      ) : results.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-dark-400 text-lg mb-2">"{debouncedQuery}" bo'yicha hech narsa topilmadi</p>
          <Link to={ROUTES.MOVIES} className="btn-primary mt-4 inline-flex">
            Barcha kinolarni ko'rish
          </Link>
        </div>
      ) : (
        <>
          <p className="text-sm text-dark-500 mb-4">
            "{debouncedQuery}" uchun {results.length} ta natija
          </p>
          <MovieGrid movies={results} />
        </>
      )}
    </div>
  )
}
