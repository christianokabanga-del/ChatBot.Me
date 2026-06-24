import { useState } from 'react'
import type { Message } from '../../types/chat'
import { useAuthStore } from '../../store/authStore'
import { ReadReceipt } from './ReadReceipt'
import { MediaPreview } from '../media/MediaPreview'
import { formatMessageTime } from '../../utils/formatDate'
import { cn } from '../../utils/cn'
import { Pencil, Trash2 } from 'lucide-react'

interface MessageBubbleProps {
  message: Message
  isLast?: boolean
}

export function MessageBubble({ message, isLast }: MessageBubbleProps) {
  const user = useAuthStore((s) => s.user)
  const isOwn = message.sender._id === user?._id
  const [showActions, setShowActions] = useState(false)

  if (message.deletedForEveryone) {
    return (
      <div className="flex justify-center py-2">
        <p className="text-xs italic text-(--color-text-muted)">
          This message was deleted
        </p>
      </div>
    )
  }

  const hasMedia = message.mediaUrl && ['image', 'video', 'file'].includes(message.messageType)

  return (
    <div
      className={cn('flex', isOwn ? 'justify-end' : 'justify-start')}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      <div
        className={cn(
          'group relative max-w-[70%] space-y-1 rounded-2xl px-4 py-2',
          isOwn
            ? 'bg-(--color-primary) text-white rounded-br-sm'
            : 'bg-(--color-bg-tertiary) text-(--color-text) rounded-bl-sm'
        )}
      >
        {!isOwn && (
          <p className="text-xs font-medium text-(--color-primary)">
            {message.sender.displayName}
          </p>
        )}

        {message.replyTo && (
          <div
            className={cn(
              'mb-1 rounded-lg border-l-4 px-3 py-1.5 text-xs',
              isOwn
                ? 'border-white/40 bg-white/10'
                : 'border-(--color-primary) bg-(--color-bg-secondary)'
            )}
          >
            <p className="font-medium">Replying to a message</p>
          </div>
        )}

        {hasMedia && message.mediaUrl && (
          <MediaPreview
            url={message.mediaUrl}
            type={message.messageType as 'image' | 'video' | 'file'}
          />
        )}

        {message.content && (
          <p className="text-sm">{message.content}</p>
        )}

        {message.messageType === 'system' && (
          <p className="text-center text-xs italic opacity-70">
            {message.content}
          </p>
        )}

        <div
          className={cn(
            'flex items-center gap-1',
            isOwn ? 'justify-end' : 'justify-start'
          )}
        >
          <span
            className={cn(
              'text-xs',
              isOwn ? 'text-white/70' : 'text-(--color-text-muted)'
            )}
          >
            {formatMessageTime(message.createdAt)}
          </span>
          {isOwn && <ReadReceipt readBy={message.readBy} />}
          {message.edited && (
            <span className="text-xs text-(--color-text-muted)">edited</span>
          )}
        </div>

        {isOwn && showActions && isLast && (
          <div className="absolute -left-12 top-0 flex flex-col gap-1">
            <button className="rounded-lg p-1.5 text-(--color-text-muted) hover:bg-(--color-bg-tertiary) transition-colors">
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button className="rounded-lg p-1.5 text-(--color-text-muted) hover:bg-(--color-bg-tertiary) transition-colors">
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
