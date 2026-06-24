import { useParams } from 'react-router-dom'
import { MessageList } from '../components/chat/MessageList'
import { MessageInput } from '../components/chat/MessageInput'
import { TypingIndicator } from '../components/chat/TypingIndicator'
import { EmptyChat } from '../components/chat/EmptyChat'
import { useChatStore } from '../store/chatStore'
import { useMessages } from '../hooks/useMessages'
import { useSocket } from '../hooks/useSocket'
import { useMarkAsRead } from '../hooks/useConversations'
import { useEffect } from 'react'

export default function Chat() {
  const { conversationId } = useParams<{ conversationId: string }>()
  const activeConversationId = useChatStore((s) => s.activeConversationId)
  const setActiveConversation = useChatStore((s) => s.setActiveConversation)
  const conversations = useChatStore((s) => s.conversations)
  const { emitTypingStart, emitTypingStop } = useSocket()
  const markAsRead = useMarkAsRead()

  const { fetchNextPage, hasNextPage, isFetchingNextPage, isLoading } =
    useMessages(conversationId || null)

  useEffect(() => {
    if (conversationId) {
      setActiveConversation(conversationId)
      markAsRead.mutate(conversationId)
    }
    return () => setActiveConversation(null)
  }, [conversationId])

  const activeConversation = conversations.find(
    (c) => c._id === (conversationId || activeConversationId)
  )

  if (!conversationId && !activeConversationId) {
    return <EmptyChat />
  }

  return (
    <div className="flex h-full flex-col">
      {activeConversation && (
        <div className="flex items-center gap-3 border-b border-(--color-border) px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-(--color-primary-light) flex items-center justify-center text-sm font-medium text-(--color-primary)">
              {activeConversation.participants
                .filter((p) => p._id !== activeConversation.participants[0]?._id)
                .map((p) => p.displayName[0])
                .join('')}
            </div>
            <div>
              <p className="text-sm font-medium">
                {activeConversation.participants
                  .map((p) => p.displayName)
                  .join(', ')}
              </p>
              <TypingIndicator conversationId={conversationId || ''} />
            </div>
          </div>
        </div>
      )}

      <MessageList
        conversationId={conversationId || ''}
        onLoadMore={() => {
          if (hasNextPage && !isFetchingNextPage) {
            fetchNextPage()
          }
        }}
        hasMore={!!hasNextPage}
        loading={isLoading}
      />

      <MessageInput
        conversationId={conversationId || ''}
        onTypingStart={() => emitTypingStart(conversationId || '')}
        onTypingStop={() => emitTypingStop(conversationId || '')}
      />
    </div>
  )
}
