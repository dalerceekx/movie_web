import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { authApi } from '@/api'
import { useAuthStore } from '@/store/authStore'
import type { LoginPayload, RegisterPayload } from '@/types'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

export function useLogin() {
  const login = useAuthStore((s) => s.login)
  const navigate = useNavigate()

  return useMutation({
    mutationFn: async (payload: LoginPayload) => {
      const res = await authApi.login(payload)
      return res
    },
    onSuccess: (data) => {
      login(data.user, data.token)
      toast.success(`Xush kelibsiz, ${data.user.username}!`)
      navigate('/')
    },
  })
}

export function useRegister() {
  const login = useAuthStore((s) => s.login)
  const navigate = useNavigate()

  return useMutation({
    mutationFn: async (payload: RegisterPayload) => {
      const res = await authApi.register(payload)
      return res
    },
    onSuccess: (data) => {
      login(data.user, data.token)
      toast.success('Ro\'yxatdan o\'tish muvaffaqiyatli!')
      navigate('/')
    },
  })
}

export function useLogout() {
  const logout = useAuthStore((s) => s.logout)
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: async () => {
      try {
        await authApi.logout()
      } catch {
        // Cookie allaqachon o'chirilgan bo'lishi mumkin
      }
    },
    onSuccess: () => {
      logout()
      queryClient.clear()
      toast.success('Tizimdan chiqdingiz')
      navigate('/login')
    },
  })
}

export function useMe() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const setUser = useAuthStore((s) => s.setUser)

  return useQuery({
    queryKey: ['auth', 'me'],
    queryFn: async () => {
      const user = await authApi.me()
      setUser(user)
      return user
    },
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000,
    retry: false,
  })
}
