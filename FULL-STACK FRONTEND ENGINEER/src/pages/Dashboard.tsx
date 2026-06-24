import { useNavigate } from 'react-router-dom'
import { MessageSquare, Users, Clock } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Avatar } from '../components/ui/Avatar'
import { useAuthStore } from '../store/authStore'
import { useChatStore } from '../store/chatStore'

export default function Dashboard() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const conversations = useChatStore((s) => s.conversations)

  const recentConversations = conversations.slice(0, 5)

  return (
    <div className="mx-auto max-w-4xl p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold">
          Welcome back, {user?.displayName || user?.username}
        </h1>
        <p className="mt-1 text-sm text-(--color-text-secondary)">
          Here's what's happening with your conversations today.
        </p>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-(--color-border) bg-(--color-bg) p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-(--color-primary-light)">
              <MessageSquare className="h-5 w-5 text-(--color-primary)" />
            </div>
            <div>
              <p className="text-2xl font-bold">{conversations.length}</p>
              <p className="text-xs text-(--color-text-secondary)">Conversations</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-(--color-border) bg-(--color-bg) p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-50">
              <Users className="h-5 w-5 text-(--color-success)" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {conversations.filter((c) => !c.isGroup).length}
              </p>
              <p className="text-xs text-(--color-text-secondary)">Direct Chats</p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-(--color-border) bg-(--color-bg) p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-yellow-50">
              <Clock className="h-5 w-5 text-(--color-warning)" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {conversations.filter((c) => {
                  const unread = c.unreadCount.find((u) => u.userId === user?._id)
                  return unread && unread.count > 0
                }).length}
              </p>
              <p className="text-xs text-(--color-text-secondary)">Unread</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-6 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Recent Conversations</h2>
        <Button onClick={() => navigate('/chat')} size="sm" variant="primary">
          New Chat
        </Button>
      </div>

      {recentConversations.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-(--color-border) p-12 text-center">
          <MessageSquare className="mb-4 h-12 w-12 text-(--color-text-muted)" />
          <h3 className="text-lg font-medium">No conversations yet</h3>
          <p className="mt-1 text-sm text-(--color-text-secondary)">
            Start a new chat to begin messaging
          </p>
          <Button
            onClick={() => navigate('/chat')}
            className="mt-4"
            variant="primary"
          >
            Start a Chat
          </Button>
        </div>
      ) : (
        <div className="space-y-2">
          {recentConversations.map((conversation) => {
            const otherParticipant = conversation.participants.find(
              (p) => p._id !== user?._id
            )
            return (
              <button
                key={conversation._id}
                onClick={() => navigate(`/chat/${conversation._id}`)}
                className="flex w-full items-center gap-4 rounded-xl border border-(--color-border) bg-(--color-bg) p-4 text-left transition-colors hover:bg-(--color-bg-secondary)"
              >
                <Avatar
                  src={otherParticipant?.avatar}
                  name={otherParticipant?.displayName || 'User'}
                  size="md"
                  online={otherParticipant?.isOnline}
                />
                <div className="min-w-0 flex-1">
                  <p className="font-medium">
                    {otherParticipant?.displayName || 'Unknown'}
                  </p>
                  <p className="truncate text-sm text-(--color-text-secondary)">
                    {conversation.lastMessage?.content || 'No messages yet'}
                  </p>
                </div>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
