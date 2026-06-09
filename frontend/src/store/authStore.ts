import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '@/types'

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  setUser: (user: User | null) => void
  setToken: (token: string | null) => void
  setLoading: (loading: boolean) => void
  login: (user: User, token: string) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,

      setUser: (user) => set({ user, isAuthenticated: Boolean(user) }),
      setToken: (token) => set({ token }),
      setLoading: (isLoading) => set({ isLoading }),

      login: (user, token) => {
        try {
          if (token) localStorage.setItem('kinoplatforma_token', token)
        } catch (e) {
          console.error('Token saqlashda xatolik:', e)
        }
        set({ user, token, isAuthenticated: true })
      },

      logout: () => {
        try {
          localStorage.removeItem('kinoplatforma_token')
        } catch (e) {
          console.error('Token o\'chirishda xatolik:', e)
        }
        set({ user: null, token: null, isAuthenticated: false })
      },
    }),
    {
      name: 'kinoplatforma-auth',
      partialize: (state) => ({ user: state.user, token: state.token, isAuthenticated: state.isAuthenticated }),
    }
  )
)
