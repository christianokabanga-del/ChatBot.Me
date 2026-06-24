import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { authService } from '../services/auth'
import { userService } from '../services/users'
import { useAuthStore } from '../store/authStore'
import { connectSocket, disconnectSocket } from '../lib/socket'
import type { LoginInput, RegisterInput } from '../types/auth'

export function useLogin() {
  const setAuth = useAuthStore((s) => s.setAuth)
  return useMutation({
    mutationFn: (data: LoginInput) => authService.login(data),
    onSuccess: (response) => {
      const { user, accessToken } = response.data
      setAuth(user, accessToken)
      connectSocket(accessToken)
    },
  })
}

export function useRegister() {
  return useMutation({
    mutationFn: (data: RegisterInput) => authService.register(data),
  })
}

export function useLogout() {
  const logout = useAuthStore((s) => s.logout)
  return useMutation({
    mutationFn: () => authService.logout(),
    onSettled: () => {
      disconnectSocket()
      logout()
    },
  })
}

export function useCurrentUser() {
  const setUser = useAuthStore((s) => s.setUser)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  return useQuery({
    queryKey: ['currentUser'],
    queryFn: async () => {
      const response = await userService.getMe()
      setUser(response.data)
      return response.data
    },
    enabled: isAuthenticated,
    staleTime: 5 * 60 * 1000,
  })
}

export function useUpdateProfile() {
  const setUser = useAuthStore((s) => s.setUser)
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: userService.updateProfile,
    onSuccess: (response) => {
      setUser(response.data)
      queryClient.invalidateQueries({ queryKey: ['currentUser'] })
    },
  })
}

export function useUpdateSettings() {
  const setUser = useAuthStore((s) => s.setUser)
  return useMutation({
    mutationFn: userService.updateSettings,
    onSuccess: (response) => {
      setUser(response.data)
    },
  })
}

export function useVerifyEmail() {
  return useMutation({
    mutationFn: authService.verifyEmail,
  })
}

export function useResendVerification() {
  return useMutation({
    mutationFn: authService.resendVerification,
  })
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: authService.forgotPassword,
  })
}

export function useResetPassword() {
  return useMutation({
    mutationFn: authService.resetPassword,
  })
}
