import { Link } from 'react-router-dom'
import { Bell, Search } from 'lucide-react'
import { Avatar } from '../ui/Avatar'
import { useAuthStore } from '../../store/authStore'

export function Navbar() {
  const user = useAuthStore((s) => s.user)

  return (
    <header className="flex h-16 items-center justify-between border-b border-(--color-border) bg-(--color-bg) px-6">
      <div className="flex items-center gap-4">
        <div className="relative hidden sm:block">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-(--color-text-muted)" />
          <input
            type="text"
            placeholder="Search..."
            className="w-64 rounded-lg border border-(--color-border) bg-(--color-bg-secondary) py-2 pl-10 pr-3 text-sm outline-none focus:border-(--color-primary) placeholder:text-(--color-text-muted)"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button className="relative rounded-lg p-2 text-(--color-text-secondary) hover:bg-(--color-bg-tertiary) transition-colors">
          <Bell className="h-5 w-5" />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-(--color-danger)" />
        </button>
        <Link to="/settings">
          <Avatar
            src={user?.avatar}
            name={user?.displayName || user?.username || 'User'}
            size="sm"
          />
        </Link>
      </div>
    </header>
  )
}
