import { Link } from 'react-router-dom'
import { Film, Search, User, LogOut, Heart, History, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { useLogout } from '@/hooks/useAuth'
import { useCategories } from '@/hooks/useCategories'
import { ROUTES } from '@/utils/constants'
import { cn } from '@/utils/cn'

export function Header() {
  const [searchQuery, setSearchQuery] = useState('')
  const [showMobileMenu, setShowMobileMenu] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const navigate = useNavigate()

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const user = useAuthStore((s) => s.user)
  const logout = useLogout()
  const { data: categories = [] } = useCategories()

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`${ROUTES.SEARCH}?q=${encodeURIComponent(searchQuery.trim())}`)
      setSearchQuery('')
      setShowMobileMenu(false)
    }
  }

  return (
    <header className="sticky top-0 z-40 bg-dark-950/80 backdrop-blur-md border-b border-dark-800">
      <div className="container-app">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to={ROUTES.HOME} className="flex items-center gap-2 group">
            <div className="w-9 h-9 bg-brand-600 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
              <Film className="w-5 h-5 text-white" />
            </div>
            <span className="hidden sm:inline text-lg font-bold text-white">KinoPlatforma</span>
          </Link>

          {/* Nav links - desktop */}
          <nav className="hidden lg:flex items-center gap-1">
            <Link to={ROUTES.HOME} className="px-3 py-2 text-sm font-medium text-dark-300 hover:text-white transition">
              Bosh sahifa
            </Link>
            <Link to={ROUTES.MOVIES} className="px-3 py-2 text-sm font-medium text-dark-300 hover:text-white transition">
              Kinolar
            </Link>
            <Link to={ROUTES.CATEGORIES} className="px-3 py-2 text-sm font-medium text-dark-300 hover:text-white transition">
              Kategoriyalar
            </Link>
          </nav>

          {/* Search - desktop */}
          <form onSubmit={onSearch} className="hidden md:flex flex-1 max-w-md mx-4">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Kino qidirish..."
                className="w-full pl-10 pr-4 py-2 bg-dark-800 border border-dark-700 rounded-lg text-sm text-white placeholder-dark-500 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition"
              />
            </div>
          </form>

          {/* User menu */}
          <div className="flex items-center gap-2">
            {isAuthenticated && user ? (
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-dark-800 transition"
                >
                  <div className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center text-white text-sm font-semibold">
                    {(user.username || 'U').charAt(0).toUpperCase()}
                  </div>
                  <span className="hidden sm:inline text-sm font-medium text-white">
                    {user.username}
                  </span>
                </button>

                {showUserMenu && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setShowUserMenu(false)}
                    />
                    <div className="absolute right-0 mt-2 w-56 bg-dark-900 border border-dark-800 rounded-xl shadow-2xl py-2 z-20 animate-fade-in">
                      <div className="px-4 py-2 border-b border-dark-800">
                        <p className="text-sm font-semibold text-white">{user.username}</p>
                        <p className="text-xs text-dark-500">{user.email}</p>
                      </div>
                      <Link
                        to={ROUTES.PROFILE}
                        onClick={() => setShowUserMenu(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-dark-300 hover:bg-dark-800 hover:text-white transition"
                      >
                        <User className="w-4 h-4" />
                        Profil
                      </Link>
                      <Link
                        to={ROUTES.FAVORITES}
                        onClick={() => setShowUserMenu(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-dark-300 hover:bg-dark-800 hover:text-white transition"
                      >
                        <Heart className="w-4 h-4" />
                        Sevimlilar
                      </Link>
                      <Link
                        to={ROUTES.HISTORY}
                        onClick={() => setShowUserMenu(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-dark-300 hover:bg-dark-800 hover:text-white transition"
                      >
                        <History className="w-4 h-4" />
                        Tarix
                      </Link>
                      {user.role === 'admin' && (
                        <Link
                          to={ROUTES.ADMIN.DASHBOARD}
                          onClick={() => setShowUserMenu(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-brand-400 hover:bg-dark-800 transition"
                        >
                          <Film className="w-4 h-4" />
                          Admin panel
                        </Link>
                      )}
                      <button
                        onClick={() => {
                          setShowUserMenu(false)
                          logout.mutate()
                        }}
                        className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-400 hover:bg-dark-800 transition"
                      >
                        <LogOut className="w-4 h-4" />
                        Chiqish
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link
                  to={ROUTES.LOGIN}
                  className="px-4 py-2 text-sm font-medium text-dark-300 hover:text-white transition"
                >
                  Kirish
                </Link>
                <Link
                  to={ROUTES.REGISTER}
                  className="px-4 py-2 text-sm font-medium bg-brand-600 hover:bg-brand-700 text-white rounded-lg transition"
                >
                  Ro'yxatdan o'tish
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            <button
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              className="md:hidden p-2 rounded-lg text-dark-300 hover:bg-dark-800 hover:text-white transition"
              aria-label="Menyu"
            >
              {showMobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        <div
          className={cn(
            'md:hidden overflow-hidden transition-all duration-300',
            showMobileMenu ? 'max-h-screen pb-4' : 'max-h-0'
          )}
        >
          <form onSubmit={onSearch} className="mt-2 mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Kino qidirish..."
                className="w-full pl-10 pr-4 py-2 bg-dark-800 border border-dark-700 rounded-lg text-sm text-white placeholder-dark-500 focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </form>
          <nav className="flex flex-col gap-1">
            <Link
              to={ROUTES.HOME}
              onClick={() => setShowMobileMenu(false)}
              className="px-3 py-2 text-sm font-medium text-dark-300 hover:text-white hover:bg-dark-800 rounded-lg transition"
            >
              Bosh sahifa
            </Link>
            <Link
              to={ROUTES.MOVIES}
              onClick={() => setShowMobileMenu(false)}
              className="px-3 py-2 text-sm font-medium text-dark-300 hover:text-white hover:bg-dark-800 rounded-lg transition"
            >
              Kinolar
            </Link>
            <Link
              to={ROUTES.CATEGORIES}
              onClick={() => setShowMobileMenu(false)}
              className="px-3 py-2 text-sm font-medium text-dark-300 hover:text-white hover:bg-dark-800 rounded-lg transition"
            >
              Kategoriyalar
            </Link>
            {categories.slice(0, 5).map((cat) => (
              <Link
                key={cat.id}
                to={ROUTES.CATEGORY(cat.slug)}
                onClick={() => setShowMobileMenu(false)}
                className="px-3 py-2 text-sm text-dark-400 hover:text-white hover:bg-dark-800 rounded-lg transition"
              >
                {cat.icon} {cat.name}
              </Link>
            ))}
            {!isAuthenticated && (
              <div className="flex gap-2 pt-2 mt-2 border-t border-dark-800">
                <Link
                  to={ROUTES.LOGIN}
                  onClick={() => setShowMobileMenu(false)}
                  className="flex-1 px-3 py-2 text-sm font-medium text-center text-dark-300 border border-dark-700 rounded-lg hover:bg-dark-800 transition"
                >
                  Kirish
                </Link>
                <Link
                  to={ROUTES.REGISTER}
                  onClick={() => setShowMobileMenu(false)}
                  className="flex-1 px-3 py-2 text-sm font-medium text-center bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition"
                >
                  Ro'yxatdan o'tish
                </Link>
              </div>
            )}
          </nav>
        </div>
      </div>
    </header>
  )
}
