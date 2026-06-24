import { Navigate } from 'react-router-dom'
import { LoginForm } from '../components/auth/LoginForm'
import { useAuthStore } from '../store/authStore'
import { MessageSquare } from 'lucide-react'

export default function Login() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-(--color-bg-secondary) p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-(--color-primary)">
            <MessageSquare className="h-6 w-6 text-white" />
          </div>
          <h1 className="mt-4 text-2xl font-bold">Welcome back</h1>
          <p className="mt-2 text-sm text-(--color-text-secondary)">
            Sign in to your ChatBot account
          </p>
        </div>

        <div className="rounded-xl border border-(--color-border) bg-(--color-bg) p-6 shadow-sm">
          <LoginForm />
        </div>
      </div>
    </div>
  )
}
