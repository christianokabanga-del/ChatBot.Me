import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router-dom'
import { loginSchema } from '../../utils/validation'
import { Input } from '../ui/Input'
import { Button } from '../ui/Button'
import { useLogin } from '../../hooks/useAuth'
import type { LoginInput } from '../../types/auth'

export function LoginForm() {
  const login = useLogin()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = (data: LoginInput) => {
    login.mutate(data)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {login.error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-(--color-danger)">
          {(login.error as { response?: { data?: { error?: string } } })?.response?.data
            ?.error || 'Login failed. Please try again.'}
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

      <Input
        id="password"
        label="Password"
        type="password"
        placeholder="Enter your password"
        error={errors.password?.message}
        {...register('password')}
      />

      <div className="flex items-center justify-between text-sm">
        <label className="flex items-center gap-2 text-(--color-text-secondary)">
          <input
            type="checkbox"
            className="rounded border-(--color-border) text-(--color-primary)"
          />
          Remember me
        </label>
        <Link
          to="/forgot-password"
          className="text-(--color-primary) hover:underline"
        >
          Forgot password?
        </Link>
      </div>

      <Button type="submit" loading={login.isPending} className="w-full">
        Sign In
      </Button>

      <p className="text-center text-sm text-(--color-text-secondary)">
        Don&apos;t have an account?{' '}
        <Link to="/register" className="text-(--color-primary) hover:underline">
          Sign up
        </Link>
      </p>
    </form>
  )
}
