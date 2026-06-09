import { Link } from 'react-router-dom'
import { Film, Github, Mail } from 'lucide-react'
import { ROUTES } from '@/utils/constants'

export function Footer() {
  return (
    <footer className="mt-16 border-t border-dark-800 bg-dark-950">
      <div className="container-app py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <Link to={ROUTES.HOME} className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
                <Film className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-white">KinoPlatforma</span>
            </Link>
            <p className="text-sm text-dark-400 leading-relaxed">
              Onlayn kinoteatr — minglab filmlar, seriallar va multfilmlar bir joyda.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-3">Ma'lumot</h3>
            <ul className="space-y-2 text-sm text-dark-400">
              <li>
                <Link to={ROUTES.MOVIES} className="hover:text-white transition">
                  Barcha kinolar
                </Link>
              </li>
              <li>
                <Link to={ROUTES.CATEGORIES} className="hover:text-white transition">
                  Kategoriyalar
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-3">Akaunt</h3>
            <ul className="space-y-2 text-sm text-dark-400">
              <li>
                <Link to={ROUTES.LOGIN} className="hover:text-white transition">
                  Kirish
                </Link>
              </li>
              <li>
                <Link to={ROUTES.REGISTER} className="hover:text-white transition">
                  Ro'yxatdan o'tish
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-3">Aloqa</h3>
            <ul className="space-y-2 text-sm text-dark-400">
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4" />
                info@kinoplatforma.uz
              </li>
              <li className="flex items-center gap-2">
                <Github className="w-4 h-4" />
                github.com/kinoplatforma
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-dark-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-dark-500">
            © {new Date().getFullYear()} KinoPlatforma. Barcha huquqlar himoyalangan.
          </p>
          <p className="text-xs text-dark-500">
            Frontend demo versiyasi
          </p>
        </div>
      </div>
    </footer>
  )
}
