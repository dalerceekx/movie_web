import client, { getToken, removeToken, setToken } from './client'
import type { AuthResponse, LoginPayload, RegisterPayload, User } from '@/types'

export const authApi = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    const { data } = await client.post<any>('/auth/login', payload)
    const token = data.accessToken || data.token
    if (token) setToken(token)
    return { ...data, token }
  },

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    const { data } = await client.post<any>('/auth/register', payload)
    const token = data.accessToken || data.token
    if (token) setToken(token)
    return { ...data, token }
  },

  async logout(): Promise<void> {
    try {
      await client.post('/auth/logout')
    } finally {
      removeToken()
    }
  },

  async me(): Promise<User> {
    const { data } = await client.get<User>('/auth/me')
    return data
  },

  hasToken(): boolean {
    return Boolean(getToken())
  },
}
