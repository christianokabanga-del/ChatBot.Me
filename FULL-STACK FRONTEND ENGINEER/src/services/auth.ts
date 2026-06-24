import { api } from '../lib/axios'
import type {
  LoginInput,
  RegisterInput,
  AuthResponse,
  ForgotPasswordInput,
  ResetPasswordInput,
  VerifyEmailInput,
} from '../types/auth'
import type { ApiResponse } from '../types'

export const authService = {
  login: (data: LoginInput) =>
    api.post<ApiResponse<AuthResponse>>('/auth/login', data).then((r) => r.data),

  register: (data: RegisterInput) =>
    api.post<ApiResponse<AuthResponse>>('/auth/register', data).then((r) => r.data),

  refresh: () =>
    api.post<ApiResponse<{ accessToken: string }>>('/auth/refresh').then((r) => r.data),

  logout: () =>
    api.post<ApiResponse<{ message: string }>>('/auth/logout').then((r) => r.data),

  verifyEmail: (data: VerifyEmailInput) =>
    api.post<ApiResponse<{ message: string }>>('/auth/verify-email', data).then((r) => r.data),

  resendVerification: () =>
    api.post<ApiResponse<{ message: string }>>('/auth/resend-verification').then((r) => r.data),

  forgotPassword: (data: ForgotPasswordInput) =>
    api.post<ApiResponse<{ message: string }>>('/auth/forgot-password', data).then((r) => r.data),

  resetPassword: (data: ResetPasswordInput) =>
    api.post<ApiResponse<{ message: string }>>('/auth/reset-password', data).then((r) => r.data),
}
