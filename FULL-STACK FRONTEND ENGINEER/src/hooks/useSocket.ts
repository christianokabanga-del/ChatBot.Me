import { useEffect, useRef } from 'react'
import { useAuthStore } from '../store/authStore'
import { useChatStore } from '../store/chatStore'
import { connectSocket, disconnectSocket, getSocket } from '../lib/socket'
import { SOCKET_EVENTS } from '../utils/constants'
import type { Message } from '../types/chat'

export function useSocket() {
  const accessToken = useAuthStore((s) => s.accessToken)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const addMessage = useChatStore((s) => s.addMessage)
  const updateMessage = useChatStore((s) => s.updateMessage)
  const removeMessage = useChatStore((s) => s.removeMessage)
  const updateConversation = useChatStore((s) => s.updateConversation)
  const addTypingUser = useChatStore((s) => s.addTypingUser)
  const removeTypingUser = useChatStore((s) => s.removeTypingUser)
  const initialized = useRef(false)

  useEffect(() => {
    if (!isAuthenticated || !accessToken || initialized.current) return

    const socket = connectSocket(accessToken)
    initialized.current = true

    socket.on(SOCKET_EVENTS.MESSAGE_NEW, (data: { message: Message }) => {
      addMessage(data.message.conversation, data.message)
      updateConversation(data.message.conversation, {
        lastMessage: {
          content: data.message.content,
          sender: data.message.sender._id,
          sentAt: data.message.createdAt,
        },
      })
    })

    socket.on(
      SOCKET_EVENTS.MESSAGE_EDITED,
      (data: { messageId: string; content: string; conversationId: string }) => {
        updateMessage(data.conversationId, data.messageId, {
          content: data.content,
          edited: true,
        })
      }
    )

    socket.on(
      SOCKET_EVENTS.MESSAGE_DELETED,
      (data: { messageId: string; conversationId: string }) => {
        removeMessage(data.conversationId, data.messageId)
      }
    )

    socket.on(
      SOCKET_EVENTS.TYPING_START,
      (data: { conversationId: string; userId: string; username: string }) => {
        addTypingUser({
          userId: data.userId,
          username: data.username,
          conversationId: data.conversationId,
        })
      }
    )

    socket.on(
      SOCKET_EVENTS.TYPING_STOP,
      (data: { conversationId: string; userId: string }) => {
        removeTypingUser(data.conversationId, data.userId)
      }
    )

    return () => {
      socket.removeAllListeners()
      disconnectSocket()
      initialized.current = false
    }
  }, [isAuthenticated, accessToken])

  const emitTypingStart = (conversationId: string) => {
    const socket = getSocket()
    socket?.emit(SOCKET_EVENTS.TYPING_START, { conversationId })
  }

  const emitTypingStop = (conversationId: string) => {
    const socket = getSocket()
    socket?.emit(SOCKET_EVENTS.TYPING_STOP, { conversationId })
  }

  return { emitTypingStart, emitTypingStop }
}
