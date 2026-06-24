import { useChatStore } from '../../store/chatStore'
import { useAuthStore } from '../../store/authStore'
import { Avatar } from '../ui/Avatar'
import { Badge } from '../ui/Badge'
import { formatConversationTime } from '../../utils/formatDate'

export function ConversationList() {
  const conversations = useChatStore((s) => s.conversations)
  const activeConversationId = useChatStore((s) => s.activeConversationId)
  const setActiveConversation = useChatStore((s) => s.setActiveConversation)
  const user = useAuthStore((s) => s.user)

  if (conversations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center">
        <p className="text-sm text-(--color-text-secondary)">No conversations</p>
      </div>
    )
  }

  return (
    <div className="space-y-1">
      {conversations.map((conversation) => {
        const otherParticipant = conversation.participants.find(
          (p) => p._id !== user?._id
        )
        const isActive = activeConversationId === conversation._id
        const unread = conversation.unreadCount.find(
          (u) => u.userId === user?._id
        )

        return (
          <button
            key={conversation._id}
            onClick={() => setActiveConversation(conversation._id)}
            className={`flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-(--color-bg-tertiary) ${
              isActive ? 'bg-(--color-primary-light)' : ''
            }`}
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
      })}
    </div>
  )
}
