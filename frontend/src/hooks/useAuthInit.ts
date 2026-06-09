import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useAuthStore } from '@/store/authStore'
import { useMe } from './useAuth'

/**
 * Autentifikatsiya holatini boshqarish uchun markaziy hook
 * - Token o'zgarganda user ma'lumotini oladi
 * - Login/logout amallarini osonlashtiradi
 */
export function useAuthInit() {
  const user = useAuthStore((s) => s.user)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const { data, isLoading } = useMe()

  useEffect(() => {
    if (data && (!user || user.id !== data.id)) {
      useAuthStore.getState().setUser(data)
    }
  }, [data, user])

  return {
    user: data || user,
    isAuthenticated,
    isLoading,
  }
}
