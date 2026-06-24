import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { resetPasswordSchema } from '../../utils/validation'
import { Input } from '../ui/Input'
import { Button } from '../ui/Button'
import { useResetPassword } from '../../hooks/useAuth'

interface ResetPasswordFormProps {
  token: string
  onSuccess: () => void
}

interface FormData {
  token: string
  newPassword: string
}

export function ResetPasswordForm({ token, onSuccess }: ResetPasswordFormProps) {
  const resetPassword = useResetPassword()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { token, newPassword: '' },
  })

  const onSubmit = (data: FormData) => {
    resetPassword.mutate(data, {
      onSuccess: () => {
        onSuccess()
      },
    })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {resetPassword.error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-(--color-danger)">
          {(resetPassword.error as { response?: { data?: { error?: string } } })?.response?.data
            ?.error || 'Failed to reset password.'}
        </div>
      )}

      <Input
        id="newPassword"
        label="New Password"
        type="password"
        placeholder="Enter new password"
        error={errors.newPassword?.message}
        {...register('newPassword')}
      />

      <input type="hidden" {...register('token')} />

      <Button type="submit" loading={resetPassword.isPending} className="w-full">
        Reset Password
      </Button>
    </form>
  )
}
