import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  MessageSquare,
  Settings,
  LogOut,
  Plus,
  Search,
  Menu,
  X,
} from 'lucide-react'
import { cn } from '../../utils/cn'
import { Avatar } from '../ui/Avatar'
import { Badge } from '../ui/Badge'
import { useAuthStore } from '../../store/authStore'
import { useChatStore } from '../../store/chatStore'
import { useLogout } from '../../hooks/useAuth'
import { formatConversationTime } from '../../utils/formatDate'

interface SidebarProps {
  onNewChat: () => void
}

export function Sidebar({ onNewChat }: SidebarProps) {
  const location = useLocation()
  const user = useAuthStore((s) => s.user)
  const conversations = useChatStore((s) => s.conversations)
  const activeConversationId = useChatStore((s) => s.activeConversationId)
  const setActiveConversation = useChatStore((s) => s.setActiveConversation)
  const logout = useLogout()
  const [search, setSearch] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)

  const filteredConversations = conversations.filter((c) => {
    const name = c.participants
      .filter((p) => p._id !== user?._id)
      .map((p) => p.displayName)
      .join(', ')
    return name.toLowerCase().includes(search.toLowerCase())
  })

  const handleLogout = () => {
    logout.mutate()
  }

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-(--color-border) p-4">
        <div className="flex items-center gap-3">
          <Avatar
            src={user?.avatar}
            name={user?.displayName || user?.username || 'User'}
            size="md"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">
              {user?.displayName || user?.username}
            </p>
            <p className="text-xs text-(--color-text-secondary)">
              {user?.isOnline ? 'Online' : 'Offline'}
            </p>
          </div>
        </div>
        <button
          onClick={onNewChat}
          className="rounded-lg p-2 text-(--color-text-secondary) hover:bg-(--color-bg-tertiary) transition-colors"
          title="New Chat"
        >
          <Plus className="h-5 w-5" />
        </button>
      </div>

      <div className="border-b border-(--color-border) p-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-(--color-text-muted)" />
          <input
            type="text"
            placeholder="Search conversations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-(--color-border) bg-(--color-bg) py-2 pl-10 pr-3 text-sm outline-none focus:border-(--color-primary) placeholder:text-(--color-text-muted)"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {filteredConversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-8 text-center">
            <MessageSquare className="mb-2 h-8 w-8 text-(--color-text-muted)" />
            <p className="text-sm text-(--color-text-secondary)">
              {search ? 'No conversations found' : 'No conversations yet'}
            </p>
          </div>
        ) : (
          filteredConversations.map((conversation) => {
            const otherParticipant = conversation.participants.find(
              (p) => p._id !== user?._id
            )
            const isActive = activeConversationId === conversation._id
            const unread = conversation.unreadCount.find(
              (u) => u.userId === user?._id
            )

            return (
              <Link
                key={conversation._id}
                to={`/chat/${conversation._id}`}
                onClick={() => {
                  setActiveConversation(conversation._id)
                  setMobileOpen(false)
                }}
                className={cn(
                  'flex items-center gap-3 px-4 py-3 transition-colors hover:bg-(--color-bg-tertiary)',
                  isActive && 'bg-(--color-primary-light)'
                )}
              >
                <Avatar
                  src={otherParticipant?.avatar}
                  name={otherParticipant?.displayName || 'User'}
                  size="md"
                  online={otherParticipant?.isOnline}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <p className="truncate text-sm font-medium">
                      {otherParticipant?.displayName || 'Unknown'}
                    </p>
                    {conversation.lastMessage && (
                      <span className="text-xs text-(--color-text-muted)">
                        {formatConversationTime(conversation.lastMessage.sentAt)}
                      </span>
                    )}
                  </div>
                  <p className="truncate text-xs text-(--color-text-secondary)">
                    {conversation.lastMessage?.content || 'No messages yet'}
                  </p>
                </div>
                <Badge count={unread?.count} />
              </Link>
            )
          })
        )}
      </div>

      <div className="border-t border-(--color-border) p-2">
        <Link
          to="/settings"
          onClick={() => setMobileOpen(false)}
          className={cn(
            'flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-(--color-text-secondary) transition-colors hover:bg-(--color-bg-tertiary)',
            location.pathname === '/settings' && 'bg-(--color-bg-tertiary) text-(--color-text)'
          )}
        >
          <Settings className="h-5 w-5" />
          Settings
        </Link>
        <button
          onClick={handleLogout}
          disabled={logout.isPending}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-(--color-text-secondary) transition-colors hover:bg-(--color-bg-tertiary) hover:text-(--color-danger)"
        >
          <LogOut className="h-5 w-5" />
          {logout.isPending ? 'Logging out...' : 'Logout'}
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="fixed left-4 top-4 z-40 rounded-lg bg-(--color-bg) p-2 shadow-lg lg:hidden"
      >
        {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {/* Desktop sidebar */}
      <aside className="hidden h-full w-80 shrink-0 border-r border-(--color-border) bg-(--color-bg) lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <aside className="fixed inset-0 z-30 h-full w-full bg-(--color-bg) lg:hidden">
          {sidebarContent}
        </aside>
      )}
    </>
  )
}
