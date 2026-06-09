import { useState } from 'react'
import { Pencil, Trash2, Plus, Search } from 'lucide-react'
import { useMovies, useMovieFilters } from '@/hooks/useMovies'
import { useDeleteMovie, useCreateMovie, useUpdateMovie } from '@/hooks/useMovie'
import { useCategories } from '@/hooks/useCategories'
import { MovieGrid } from '@/components/movie/MovieGrid'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { MovieForm } from '@/components/admin/MovieForm'
import type { Movie, CreateMoviePayload } from '@/types'
import toast from 'react-hot-toast'

export function AdminMovies() {
  const { filters, updateFilter, setPage, setFilters } = useMovieFilters({ limit: 24 })
  const { data, isLoading } = useMovies(filters)
  const { data: categories = [] } = useCategories()
  const create = useCreateMovie()
  const update = useUpdateMovie()
  const del = useDeleteMovie()

  const [editing, setEditing] = useState<Movie | null>(null)
  const [showCreate, setShowCreate] = useState(false)

  const onSubmit = (payload: CreateMoviePayload) => {
    if (editing) {
      update.mutate(
        { id: editing.id, payload },
        {
          onSuccess: () => {
            setEditing(null)
          },
        }
      )
    } else {
      create.mutate(payload, {
        onSuccess: () => setShowCreate(false),
      })
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">Kinolar</h1>
          <p className="text-dark-400 text-sm mt-1">
            Jami: {data?.total ?? 0} ta kino
          </p>
        </div>
        <Button onClick={() => setShowCreate(true)} leftIcon={<Plus className="w-4 h-4" />}>
          Yangi kino
        </Button>
      </div>

      <div className="card p-4">
        <Input
          placeholder="Sarlavha bo'yicha qidirish..."
          value={filters.search || ''}
          onChange={(e) => updateFilter('search', e.target.value || undefined)}
          leftIcon={<Search className="w-4 h-4" />}
        />
      </div>

      {isLoading || !data ? (
        <div className="text-center py-10 text-dark-500">Yuklanmoqda...</div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {data.movies.map((movie) => (
              <div key={movie.id} className="card overflow-hidden group">
                <div className="aspect-[2/3] bg-dark-800 relative">
                  {movie.posterUrl && (
                    <img
                      src={movie.posterUrl}
                      alt={movie.title}
                      className="w-full h-full object-cover"
                    />
                  )}
                  <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
                    <button
                      onClick={() => setEditing(movie)}
                      className="p-2 rounded-full bg-brand-600 text-white hover:bg-brand-700"
                      aria-label="Tahrirlash"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`"${movie.title}" ni o'chirishni xohlaysizmi?`)) {
                          del.mutate(movie.id)
                        }
                      }}
                      className="p-2 rounded-full bg-red-600 text-white hover:bg-red-700"
                      aria-label="O'chirish"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="p-2">
                  <p className="text-xs font-medium text-white truncate">{movie.title}</p>
                  <p className="text-[10px] text-dark-500">{movie.year}</p>
                </div>
              </div>
            ))}
          </div>
          {data.totalPages > 1 && (
            <div className="flex justify-center">
              {Array.from({ length: data.totalPages }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => setPage(i + 1)}
                  className={`mx-1 px-3 py-1 rounded ${
                    filters.page === i + 1
                      ? 'bg-brand-600 text-white'
                      : 'bg-dark-800 text-dark-300'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <Modal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        title="Yangi kino qo'shish"
        size="xl"
      >
        <MovieForm
          onSubmit={onSubmit}
          isLoading={create.isPending}
          categories={categories}
        />
      </Modal>

      <Modal
        isOpen={Boolean(editing)}
        onClose={() => setEditing(null)}
        title="Kinoni tahrirlash"
        size="xl"
      >
        {editing && (
          <MovieForm
            initial={editing}
            onSubmit={onSubmit}
            isLoading={update.isPending}
            categories={categories}
          />
        )}
      </Modal>
    </div>
  )
}
