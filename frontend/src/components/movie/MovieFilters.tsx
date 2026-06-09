import { useState } from 'react'
import { Filter, X } from 'lucide-react'
import { SORT_OPTIONS } from '@/utils/constants'
import type { MovieFilters } from '@/types'
import type { Category } from '@/types'
import { cn } from '@/utils/cn'

interface MovieFiltersProps {
  filters: MovieFilters
  onChange: (filters: MovieFilters) => void
  categories: Category[]
  className?: string
}

const CURRENT_YEAR = new Date().getFullYear()
const YEARS = Array.from({ length: 50 }, (_, i) => CURRENT_YEAR - i)

export function MovieFilters({ filters, onChange, categories, className }: MovieFiltersProps) {
  const [isOpen, setIsOpen] = useState(false)

  const update = <K extends keyof MovieFilters>(key: K, value: MovieFilters[K]) => {
    onChange({ ...filters, [key]: value, page: 1 })
  }

  const reset = () => {
    onChange({ page: 1, limit: filters.limit || 20, sortBy: 'newest' })
  }

  const hasActiveFilters =
    filters.genre || filters.year || filters.minRating || (filters.sortBy && filters.sortBy !== 'newest')

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setIsOpen(true)}
        className="lg:hidden w-full mb-4 btn-secondary"
      >
        <Filter className="w-4 h-4" />
        Filtrlar {hasActiveFilters && <span className="ml-auto w-2 h-2 bg-brand-500 rounded-full" />}
      </button>

      {/* Sidebar */}
      <aside
        className={cn(
          'lg:block lg:sticky lg:top-20 lg:self-start',
          'fixed lg:static inset-0 z-50 lg:z-auto bg-black/50 lg:bg-transparent',
          isOpen ? 'block' : 'hidden lg:block',
          className
        )}
        onClick={() => setIsOpen(false)}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="lg:bg-dark-900 lg:border lg:border-dark-800 lg:rounded-xl w-80 max-w-[85vw] h-full lg:h-auto overflow-y-auto p-6 lg:p-4"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-white">Filtrlar</h3>
            <div className="flex items-center gap-2">
              {hasActiveFilters && (
                <button
                  onClick={reset}
                  className="text-xs text-brand-400 hover:text-brand-300 transition"
                >
                  Tozalash
                </button>
              )}
              <button
                onClick={() => setIsOpen(false)}
                className="lg:hidden p-1 text-dark-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {/* Sort */}
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">
                Tartiblash
              </label>
              <select
                value={filters.sortBy || 'newest'}
                onChange={(e) => update('sortBy', e.target.value as MovieFilters['sortBy'])}
                className="input"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">
                Janr
              </label>
              <div className="space-y-1 max-h-60 overflow-y-auto">
                <button
                  onClick={() => update('genre', undefined)}
                  className={cn(
                    'w-full text-left px-3 py-2 rounded-lg text-sm transition',
                    !filters.genre
                      ? 'bg-brand-600 text-white'
                      : 'text-dark-300 hover:bg-dark-800'
                  )}
                >
                  Barchasi
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => update('genre', cat.slug)}
                    className={cn(
                      'w-full text-left px-3 py-2 rounded-lg text-sm transition',
                      filters.genre === cat.slug
                        ? 'bg-brand-600 text-white'
                        : 'text-dark-300 hover:bg-dark-800'
                    )}
                  >
                    {cat.icon} {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Year */}
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">
                Yil
              </label>
              <select
                value={filters.year || ''}
                onChange={(e) => update('year', e.target.value ? Number(e.target.value) : undefined)}
                className="input"
              >
                <option value="">Barchasi</option>
                {YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            {/* Min rating */}
            <div>
              <label className="block text-sm font-medium text-dark-300 mb-2">
                Minimal baho: {filters.minRating || 0}
              </label>
              <input
                type="range"
                min={0}
                max={10}
                step={0.5}
                value={filters.minRating || 0}
                onChange={(e) => update('minRating', Number(e.target.value))}
                className="w-full accent-brand-500"
              />
            </div>
          </div>

          <button
            onClick={() => setIsOpen(false)}
            className="lg:hidden w-full mt-6 btn-primary"
          >
            Natijalarni ko'rsatish
          </button>
        </div>
      </aside>
    </>
  )
}
