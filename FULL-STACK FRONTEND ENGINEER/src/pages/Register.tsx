import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { RegisterForm } from '../components/auth/RegisterForm'
import { useAuthStore } from '../store/authStore'
import { MessageSquare, Mail } from 'lucide-react'
import { Button } from '../components/ui/Button'

export default function Register() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const navigate = useNavigate()
  const [registered, setRegistered] = useState(false)

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  if (registered) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-(--color-bg-secondary) p-4">
        <div className="w-full max-w-md space-y-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-(--color-success)">
            <Mail className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold">Check your email</h1>
          <p className="text-sm text-(--color-text-secondary)">
            We've sent a verification link to your email address. Please verify your
            email to continue.
          </p>
          <Button onClick={() => navigate('/login')} variant="primary">
            Go to Login
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-(--color-bg-secondary) p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-(--color-primary)">
            <MessageSquare className="h-6 w-6 text-white" />
          </div>
          <h1 className="mt-4 text-2xl font-bold">Create an account</h1>
          <p className="mt-2 text-sm text-(--color-text-secondary)">
            Get started with ChatBot
          </p>
        </div>

        <div className="rounded-xl border border-(--color-border) bg-(--color-bg) p-6 shadow-sm">
          <RegisterForm onSuccess={() => setRegistered(true)} />
        </div>
      </div>
    </div>
  )
}
