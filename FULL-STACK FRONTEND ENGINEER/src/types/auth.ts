export interface LoginInput {
  email: string
  password: string
}

export interface RegisterInput {
  username: string
  email: string
  password: string
}

export interface AuthResponse {
  user: User
  accessToken: string
}

export interface User {
  _id: string
  username: string
  email: string
  displayName: string
  avatar: string | null
  bio: string
  isVerified: boolean
  isOnline: boolean
  lastSeen: string
  status: 'online' | 'offline' | 'away' | 'busy'
  settings: UserSettings
  createdAt: string
  updatedAt: string
}

export interface UserSettings {
  theme: 'light' | 'dark' | 'system'
  notifications: boolean
  soundEnabled: boolean
}

export interface UpdateProfileInput {
  displayName?: string
  bio?: string
  avatar?: string
}

export interface UpdateSettingsInput {
  theme?: 'light' | 'dark' | 'system'
  notifications?: boolean
  soundEnabled?: boolean
}

export interface ForgotPasswordInput {
  email: string
}

export interface ResetPasswordInput {
  token: string
  newPassword: string
}

export interface VerifyEmailInput {
  token: string
}
