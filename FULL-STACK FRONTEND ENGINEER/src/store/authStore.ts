import { create } from 'zustand'
import type { User } from '../types/auth'
import { TOKEN_STORAGE_KEY } from '../utils/constants'

interface AuthState {
  user: User | null
  accessToken: string | null
  isAuthenticated: boolean
  setAuth: (user: User, accessToken: string) => void
  setUser: (user: User) => void
  setAccessToken: (token: string) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: (() => {
    try {
      const stored = localStorage.getItem('user')
      return stored ? JSON.parse(stored) : null
    } catch {
      return null
    }
  })(),
  accessToken: localStorage.getItem(TOKEN_STORAGE_KEY),
  isAuthenticated: !!localStorage.getItem(TOKEN_STORAGE_KEY),

  setAuth: (user, accessToken) => {
    localStorage.setItem('user', JSON.stringify(user))
    localStorage.setItem(TOKEN_STORAGE_KEY, accessToken)
    set({ user, accessToken, isAuthenticated: true })
  },

  setUser: (user) => {
    localStorage.setItem('user', JSON.stringify(user))
    set({ user })
  },

  setAccessToken: (token) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, token)
    set({ accessToken: token })
  },

  logout: () => {
    localStorage.removeItem('user')
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    set({ user: null, accessToken: null, isAuthenticated: false })
  },
}))
