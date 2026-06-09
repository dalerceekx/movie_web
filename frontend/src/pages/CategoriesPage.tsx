import { Link } from 'react-router-dom'
import { useCategories } from '@/hooks/useCategories'
import { ROUTES } from '@/utils/constants'
import { Spinner } from '@/components/ui/Spinner'

export function CategoriesPage() {
  const { data: categories = [], isLoading } = useCategories()

  return (
    <div className="container-app py-8 md:py-12">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-white">Kategoriyalar</h1>
        <p className="text-dark-400 mt-1">
          Yoqtirgan janringizni tanlang
        </p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <Spinner size="xl" />
        </div>
      ) : categories.length === 0 ? (
        <p className="text-center text-dark-500 py-12">Kategoriyalar topilmadi</p>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={ROUTES.CATEGORY(cat.slug)}
              className="card-hover p-6 group"
            >
              <div className="text-5xl mb-3 group-hover:scale-110 transition-transform">
                {cat.icon}
              </div>
              <h3 className="text-lg font-bold text-white mb-1">{cat.name}</h3>
              {cat.description && (
                <p className="text-xs text-dark-400 line-clamp-2">{cat.description}</p>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
