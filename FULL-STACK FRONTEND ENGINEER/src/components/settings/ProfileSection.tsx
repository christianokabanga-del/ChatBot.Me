import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRef } from 'react'
import { Camera } from 'lucide-react'
import { Input } from '../ui/Input'
import { Button } from '../ui/Button'
import { Avatar } from '../ui/Avatar'
import { useAuthStore } from '../../store/authStore'
import { useUpdateProfile } from '../../hooks/useAuth'
import { useUploadAvatar } from '../../hooks/useUpload'
import { updateProfileSchema } from '../../utils/validation'
import type { z } from 'zod'

type ProfileForm = z.infer<typeof updateProfileSchema>

export function ProfileSection() {
  const user = useAuthStore((s) => s.user)
  const updateProfile = useUpdateProfile()
  const uploadAvatar = useUploadAvatar()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<ProfileForm>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      displayName: user?.displayName || '',
      bio: user?.bio || '',
    },
  })

  const onSubmit = (data: ProfileForm) => {
    updateProfile.mutate(data)
  }

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      uploadAvatar.mutate(file)
    }
  }

  return (
    <div className="rounded-xl border border-(--color-border) bg-(--color-bg) p-6">
      <h2 className="text-lg font-semibold">Profile</h2>
      <p className="mt-1 text-sm text-(--color-text-secondary)">
        Update your profile information
      </p>

      <div className="mt-6 flex items-center gap-4">
        <div className="relative">
          <Avatar
            src={user?.avatar}
            name={user?.displayName || user?.username || 'User'}
            size="xl"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="absolute bottom-0 right-0 rounded-full bg-(--color-primary) p-1.5 text-white shadow-lg hover:bg-(--color-primary-hover) transition-colors"
          >
            <Camera className="h-4 w-4" />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleAvatarChange}
          />
        </div>
        <div>
          <p className="font-medium">{user?.displayName || user?.username}</p>
          <p className="text-sm text-(--color-text-secondary)">{user?.email}</p>
        </div>
      </div>

      {uploadAvatar.error && (
        <p className="mt-2 text-sm text-(--color-danger)">
          Failed to upload avatar
        </p>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
        <Input
          id="displayName"
          label="Display Name"
          error={errors.displayName?.message}
          {...register('displayName')}
        />

        <div className="space-y-1">
          <label
            htmlFor="bio"
            className="block text-sm font-medium text-(--color-text)"
          >
            Bio
          </label>
          <textarea
            id="bio"
            rows={3}
            className="w-full rounded-lg border border-(--color-border) bg-(--color-bg) px-3 py-2 text-sm outline-none focus:border-(--color-primary) focus:ring-1 focus:ring-(--color-primary) placeholder:text-(--color-text-muted)"
            placeholder="Tell us about yourself"
            {...register('bio')}
          />
          {errors.bio && (
            <p className="text-xs text-(--color-danger)">{errors.bio.message}</p>
          )}
        </div>

        <Button
          type="submit"
          loading={updateProfile.isPending}
          disabled={!isDirty}
          size="sm"
        >
          Save Profile
        </Button>
      </form>
    </div>
  )
}
