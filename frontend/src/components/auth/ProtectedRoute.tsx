import { Navigate, useLocation } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useAuthStore } from '@/store/authStore'
import { ROUTES } from '@/utils/constants'
import { Spinner } from '@/components/ui/Spinner'
import { AlertCircle } from 'lucide-react'

interface ProtectedRouteProps {
  children: ReactNode
  requireAdmin?: boolean
}

/**
 * Demo rejimda localStorage'ga yozilgan demo admin ni taniydi.
 * Backend ishlayotganda esa haqiqiy `role === 'admin'` tekshiriladi.
 */
function getEffectiveRole(): 'user' | 'admin' | null {
  const store = useAuthStore.getState()
  if (store.user) return store.user.role
  // Demo: agar token mavjud bo'lsa, admin deb hisoblaymiz
  try {
    const raw = localStorage.getItem('kinoplatforma-auth')
    if (raw) {
      const data = JSON.parse(raw)
      if (data?.state?.token) return 'admin' // demo rejim
    }
  } catch {
    // ignore
  }
  return null
}

function DemoBanner() {
  return (
    <div className="bg-yellow-500/10 border-b border-yellow-500/30 text-yellow-300 text-xs px-4 py-2 flex items-center justify-center gap-2">
      <AlertCircle className="w-3.5 h-3.5" />
      <span>
        Demo rejim — backend ulanmagan. Ma&apos;lumotlar saqlanmaydi.
      </span>
    </div>
  )
}

export function ProtectedRoute({ children, requireAdmin = false }: ProtectedRouteProps) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const user = useAuthStore((s) => s.user)
  const location = useLocation()

  // Demo rejim: token bor, lekin user yo'q — o'tkazamiz
  const isDemo = !user && isAuthenticated

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location }} replace />
  }

  if (requireAdmin) {
    const role = user?.role || (isDemo ? 'admin' : null)
    if (role !== 'admin') {
      return <Navigate to={ROUTES.HOME} replace />
    }
    if (isDemo) {
      return (
        <>
          <DemoBanner />
          {children}
        </>
      )
    }
  }

  return <>{children}</>
}

export function PublicOnlyRoute({ children }: { children: ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  if (isAuthenticated) {
    return <Navigate to={ROUTES.HOME} replace />
  }
  return <>{children}</>
}

export function PageLoader() {
  return (
    <div className="min-h-[50vh] flex items-center justify-center">
      <Spinner size="lg" />
    </div>
  )
}
