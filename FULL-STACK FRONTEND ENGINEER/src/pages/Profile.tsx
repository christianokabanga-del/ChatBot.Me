import { useParams } from 'react-router-dom'
import { useUserProfile } from '../hooks/useUsers'
import { useAuthStore } from '../store/authStore'
import { Avatar } from '../components/ui/Avatar'
import { Spinner } from '../components/ui/Spinner'
import { formatLastSeen, formatDateDivider } from '../utils/formatDate'
import { Calendar, Mail } from 'lucide-react'

export default function Profile() {
  const { userId } = useParams<{ userId: string }>()
  const currentUser = useAuthStore((s) => s.user)
  const targetUserId = userId || currentUser?._id || ''
  const { data, isLoading, error } = useUserProfile(targetUserId)

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Spinner size="lg" />
      </div>
    )
  }

  if (error || !data?.data) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-(--color-text-secondary)">User not found</p>
      </div>
    )
  }

  const profile = data.data
  const isOwnProfile = currentUser?._id === profile._id

  return (
    <div className="mx-auto max-w-2xl p-6">
      <div className="rounded-xl border border-(--color-border) bg-(--color-bg) p-8 text-center">
        <Avatar
          src={profile.avatar}
          name={profile.displayName || profile.username}
          size="xl"
          className="mx-auto"
        />
        <h1 className="mt-4 text-2xl font-bold">
          {profile.displayName || profile.username}
        </h1>
        {profile.displayName && (
          <p className="text-sm text-(--color-text-secondary)">
            @{profile.username}
          </p>
        )}
        {profile.bio && (
          <p className="mt-2 text-sm text-(--color-text-secondary)">{profile.bio}</p>
        )}

        <div className="mt-4 flex items-center justify-center gap-6 text-sm text-(--color-text-secondary)">
          <div className="flex items-center gap-1.5">
            <span
              className={`h-2 w-2 rounded-full ${
                profile.isOnline ? 'bg-(--color-success)' : 'bg-(--color-text-muted)'
              }`}
            />
            {profile.isOnline ? 'Online' : formatLastSeen(profile.lastSeen)}
          </div>
          <div className="flex items-center gap-1.5">
            <Calendar className="h-4 w-4" />
            Joined {formatDateDivider(profile.createdAt)}
          </div>
          {isOwnProfile && (
            <div className="flex items-center gap-1.5">
              <Mail className="h-4 w-4" />
              {profile.email}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
