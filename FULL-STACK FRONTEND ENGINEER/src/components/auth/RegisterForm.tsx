import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router-dom'
import { registerSchema } from '../../utils/validation'
import { Input } from '../ui/Input'
import { Button } from '../ui/Button'
import { useRegister } from '../../hooks/useAuth'
import type { RegisterInput } from '../../types/auth'

interface RegisterFormProps {
  onSuccess: () => void
}

export function RegisterForm({ onSuccess }: RegisterFormProps) {
  const registerMutation = useRegister()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  })

  const onSubmit = (data: RegisterInput) => {
    registerMutation.mutate(data, {
      onSuccess: () => {
        onSuccess()
      },
    })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {registerMutation.error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-(--color-danger)">
          {(registerMutation.error as { response?: { data?: { error?: string } } })?.response
            ?.data?.error || 'Registration failed. Please try again.'}
        </div>
      )}

      <Input
        id="username"
        label="Username"
        placeholder="Choose a username"
        error={errors.username?.message}
        {...register('username')}
      />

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
        placeholder="Create a strong password"
        error={errors.password?.message}
        {...register('password')}
      />

      <Button type="submit" loading={registerMutation.isPending} className="w-full">
        Create Account
      </Button>

      <p className="text-center text-sm text-(--color-text-secondary)">
        Already have an account?{' '}
        <Link to="/login" className="text-(--color-primary) hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  )
}
