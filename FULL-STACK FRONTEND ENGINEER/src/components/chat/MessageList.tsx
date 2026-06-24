import { useEffect, useRef, useCallback } from 'react'
import { useChatStore } from '../../store/chatStore'
import { MessageBubble } from './MessageBubble'
import { DateDivider } from './DateDivider'
import { Spinner } from '../ui/Spinner'
import { formatDateDivider } from '../../utils/formatDate'

interface MessageListProps {
  conversationId: string
  onLoadMore: () => void
  hasMore: boolean
  loading: boolean
}

export function MessageList({
  conversationId,
  onLoadMore,
  hasMore,
  loading,
}: MessageListProps) {
  const messages = useChatStore((s) => s.messages[conversationId] || [])
  const bottomRef = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const prevLengthRef = useRef(messages.length)
  const isNearBottomRef = useRef(true)

  const checkNearBottom = useCallback(() => {
    const container = containerRef.current
    if (!container) return
    const threshold = 100
    isNearBottomRef.current =
      container.scrollHeight - container.scrollTop - container.clientHeight < threshold
  }, [])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    container.addEventListener('scroll', checkNearBottom)
    return () => container.removeEventListener('scroll', checkNearBottom)
  }, [checkNearBottom])

  useEffect(() => {
    if (isNearBottomRef.current || messages.length <= prevLengthRef.current) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
    prevLengthRef.current = messages.length
  }, [messages.length])

  const handleScroll = useCallback(() => {
    const container = containerRef.current
    if (!container || !hasMore || loading) return
    if (container.scrollTop < 100) {
      const prevHeight = container.scrollHeight
      onLoadMore()
      requestAnimationFrame(() => {
        container.scrollTop = container.scrollHeight - prevHeight
      })
    }
  }, [hasMore, loading, onLoadMore])

  let lastDate = ''

  if (loading && messages.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <Spinner size="lg" />
      </div>
    )
  }

  if (messages.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <p className="text-sm text-(--color-text-secondary)">
          No messages yet. Start a conversation!
        </p>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      className="flex-1 overflow-y-auto px-4 py-4"
    >
      {hasMore && (
        <div className="mb-4 text-center">
          {loading ? (
            <Spinner size="sm" />
          ) : (
            <button
              onClick={onLoadMore}
              className="text-xs text-(--color-primary) hover:underline"
            >
              Load older messages
            </button>
          )}
        </div>
      )}

      <div className="space-y-1">
        {messages.map((message, index) => {
          const messageDate = formatDateDivider(message.createdAt)
          const showDateDivider = messageDate !== lastDate
          lastDate = messageDate

          return (
            <div key={message._id}>
              {showDateDivider && <DateDivider date={message.createdAt} />}
              <MessageBubble
                message={message}
                isLast={index === messages.length - 1}
              />
            </div>
          )
        })}
      </div>

      <div ref={bottomRef} />
    </div>
  )
}
