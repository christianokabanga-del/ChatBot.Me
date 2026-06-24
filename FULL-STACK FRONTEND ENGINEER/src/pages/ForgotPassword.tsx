import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { forgotPasswordSchema } from '../utils/validation'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'
import { useForgotPassword } from '../hooks/useAuth'
import { MessageSquare, ArrowLeft } from 'lucide-react'
import type { ForgotPasswordInput } from '../types/auth'

export default function ForgotPassword() {
  const forgotPassword = useForgotPassword()
  const [sent, setSent] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
  })

  const onSubmit = (data: ForgotPasswordInput) => {
    forgotPassword.mutate(data, {
      onSuccess: () => setSent(true),
    })
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-(--color-bg-secondary) p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-(--color-primary)">
            <MessageSquare className="h-6 w-6 text-white" />
          </div>
          <h1 className="mt-4 text-2xl font-bold">
            {sent ? 'Check your email' : 'Forgot password?'}
          </h1>
          <p className="mt-2 text-sm text-(--color-text-secondary)">
            {sent
              ? "We've sent a password reset link to your email"
              : "Enter your email and we'll send you a reset link"}
          </p>
        </div>

        {!sent ? (
          <div className="rounded-xl border border-(--color-border) bg-(--color-bg) p-6 shadow-sm">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {forgotPassword.error && (
                <div className="rounded-lg bg-red-50 p-3 text-sm text-(--color-danger)">
                  {(forgotPassword.error as { response?: { data?: { error?: string } } })?.response
                    ?.data?.error || 'Something went wrong.'}
                </div>
              )}

              <Input
                id="email"
                label="Email"
                type="email"
                placeholder="Enter your email"
                error={errors.email?.message}
                {...register('email')}
              />

              <Button type="submit" loading={forgotPassword.isPending} className="w-full">
                Send Reset Link
              </Button>
            </form>
          </div>
        ) : (
          <div className="text-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 text-sm text-(--color-primary) hover:underline"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to login
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
