import { useNavigate } from 'react-router-dom'
import type { Conversation } from '../../types/chat'
import { useAuthStore } from '../../store/authStore'
import { Avatar } from '../ui/Avatar'
import { Badge } from '../ui/Badge'
import { formatConversationTime } from '../../utils/formatDate'

interface ConversationItemProps {
  conversation: Conversation
}

export function ConversationItem({ conversation }: ConversationItemProps) {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)

  const otherParticipant = conversation.participants.find(
    (p) => p._id !== user?._id
  )
  const unread = conversation.unreadCount.find(
    (u) => u.userId === user?._id
  )

  return (
    <button
      onClick={() => navigate(`/chat/${conversation._id}`)}
      className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-(--color-bg-tertiary)"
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
    </button>
  )
}
