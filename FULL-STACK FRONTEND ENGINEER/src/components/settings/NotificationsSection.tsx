import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { settingsSchema } from '../../utils/validation'
import { useAuthStore } from '../../store/authStore'
import { useUpdateSettings } from '../../hooks/useAuth'
import type { UpdateSettingsInput } from '../../types/auth'

export function NotificationsSection() {
  const user = useAuthStore((s) => s.user)
  const updateSettings = useUpdateSettings()

  const { register, watch } = useForm<UpdateSettingsInput>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      notifications: user?.settings?.notifications ?? true,
      soundEnabled: user?.settings?.soundEnabled ?? true,
      theme: user?.settings?.theme ?? 'system',
    },
  })

  const values = watch()

  useEffect(() => {
    const timeout = setTimeout(() => {
      updateSettings.mutate(values)
    }, 500)
    return () => clearTimeout(timeout)
  }, [values.notifications, values.soundEnabled, values.theme])

  const themes = [
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
    { value: 'system', label: 'System' },
  ] as const

  return (
    <div className="rounded-xl border border-(--color-border) bg-(--color-bg) p-6">
      <h2 className="text-lg font-semibold">Notifications & Preferences</h2>
      <p className="mt-1 text-sm text-(--color-text-secondary)">
        Customize your experience
      </p>

      <div className="mt-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium">Push Notifications</p>
            <p className="text-xs text-(--color-text-secondary)">
              Receive notifications for new messages
            </p>
          </div>
          <label className="relative inline-flex cursor-pointer items-center">
            <input
              type="checkbox"
              className="peer sr-only"
              {...register('notifications')}
            />
            <div className="h-6 w-11 rounded-full bg-(--color-border) after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all peer-checked:bg-(--color-primary) peer-checked:after:translate-x-full" />
          </label>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium">Sound</p>
            <p className="text-xs text-(--color-text-secondary)">
              Play sound for incoming messages
            </p>
          </div>
          <label className="relative inline-flex cursor-pointer items-center">
            <input
              type="checkbox"
              className="peer sr-only"
              {...register('soundEnabled')}
            />
            <div className="h-6 w-11 rounded-full bg-(--color-border) after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all peer-checked:bg-(--color-primary) peer-checked:after:translate-x-full" />
          </label>
        </div>

        <div>
          <p className="mb-2 text-sm font-medium">Theme</p>
          <div className="flex gap-2">
            {themes.map(({ value, label }) => (
              <label
                key={value}
                className={`flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2 text-sm transition-colors ${
                  values.theme === value
                    ? 'border-(--color-primary) bg-(--color-primary-light) text-(--color-primary)'
                    : 'border-(--color-border) hover:bg-(--color-bg-tertiary)'
                }`}
              >
                <input
                  type="radio"
                  value={value}
                  className="sr-only"
                  {...register('theme')}
                />
                {label}
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
