import { Link } from 'react-router-dom'
import { Film } from 'lucide-react'
import { ROUTES } from '@/utils/constants'

export function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center container-app">
      <div className="text-center">
        <div className="w-20 h-20 mx-auto rounded-full bg-dark-900 flex items-center justify-center mb-6">
          <Film className="w-10 h-10 text-brand-500" />
        </div>
        <h1 className="text-6xl md:text-8xl font-black text-white mb-4">404</h1>
        <p className="text-xl text-dark-300 mb-2">Sahifa topilmadi</p>
        <p className="text-sm text-dark-500 mb-6">
          Siz qidirgan sahifa mavjud emas yoki o'chirilgan
        </p>
        <Link to={ROUTES.HOME} className="btn-primary inline-flex">
          Bosh sahifaga qaytish
        </Link>
      </div>
    </div>
  )
}
