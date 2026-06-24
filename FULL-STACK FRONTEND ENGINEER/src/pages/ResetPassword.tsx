import { useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { ResetPasswordForm } from '../components/auth/ResetPasswordForm'
import { MessageSquare, CheckCircle } from 'lucide-react'
import { Button } from '../components/ui/Button'

export default function ResetPassword() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') || ''
  const [success, setSuccess] = useState(false)

  return (
    <div className="flex min-h-screen items-center justify-center bg-(--color-bg-secondary) p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-(--color-primary)">
            <MessageSquare className="h-6 w-6 text-white" />
          </div>
          <h1 className="mt-4 text-2xl font-bold">
            {success ? 'Password reset successful' : 'Reset your password'}
          </h1>
        </div>

        {!token && !success ? (
          <div className="rounded-xl border border-(--color-border) bg-(--color-bg) p-6 text-center shadow-sm">
            <p className="text-sm text-(--color-text-secondary)">
              Invalid or missing reset token. Please request a new password reset link.
            </p>
            <Link
              to="/forgot-password"
              className="mt-4 inline-block text-sm text-(--color-primary) hover:underline"
            >
              Request new reset link
            </Link>
          </div>
        ) : success ? (
          <div className="rounded-xl border border-(--color-border) bg-(--color-bg) p-6 text-center shadow-sm">
            <CheckCircle className="mx-auto h-12 w-12 text-(--color-success)" />
            <p className="mt-4 text-sm text-(--color-text-secondary)">
              Your password has been successfully reset.
            </p>
            <Link to="/login">
              <Button className="mt-4">Go to Login</Button>
            </Link>
          </div>
        ) : (
          <div className="rounded-xl border border-(--color-border) bg-(--color-bg) p-6 shadow-sm">
            <ResetPasswordForm token={token} onSuccess={() => setSuccess(true)} />
          </div>
        )}
      </div>
    </div>
  )
}
