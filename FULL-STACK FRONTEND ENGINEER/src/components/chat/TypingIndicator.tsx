import { useChatStore } from '../../store/chatStore'

interface TypingIndicatorProps {
  conversationId: string
}

export function TypingIndicator({ conversationId }: TypingIndicatorProps) {
  const typingUsers = useChatStore((s) => s.typingUsers)
  const users = typingUsers.filter((u) => u.conversationId === conversationId)

  if (users.length === 0) return null

  const names = users.map((u) => u.username)
  const text =
    names.length === 1
      ? `${names[0]} is typing...`
      : names.length === 2
        ? `${names[0]} and ${names[1]} are typing...`
        : `${names[0]} and ${names.length - 1} others are typing...`

  return (
    <div className="flex items-center gap-1 text-xs text-(--color-text-muted)">
      <span className="flex gap-0.5">
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-(--color-text-muted)" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-(--color-text-muted) [animation-delay:0.1s]" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-(--color-text-muted) [animation-delay:0.2s]" />
      </span>
      <span>{text}</span>
    </div>
  )
}
