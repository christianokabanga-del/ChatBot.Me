import { ProfileSection } from '../components/settings/ProfileSection'
import { PasswordSection } from '../components/settings/PasswordSection'
import { NotificationsSection } from '../components/settings/NotificationsSection'
import { DangerSection } from '../components/settings/DangerSection'

export default function Settings() {
  return (
    <div className="mx-auto max-w-2xl space-y-8 overflow-y-auto p-6">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="mt-1 text-sm text-(--color-text-secondary)">
          Manage your account settings and preferences
        </p>
      </div>

      <ProfileSection />
      <PasswordSection />
      <NotificationsSection />
      <DangerSection />
    </div>
  )
}
