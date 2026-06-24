import { useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { messageService } from '../services/messages'
import { useChatStore } from '../store/chatStore'

export function useMessages(conversationId: string | null) {
  return useInfiniteQuery({
    queryKey: ['messages', conversationId],
    queryFn: async ({ pageParam }) => {
      if (!conversationId) throw new Error('No conversation selected')
      const response = await messageService.getMessages(conversationId, {
        limit: 50,
        before: pageParam,
      })
      return response.data
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => {
      if (lastPage.length < 50) return undefined
      return lastPage[lastPage.length - 1]?._id
    },
    enabled: !!conversationId,
    staleTime: 10 * 1000,
  })
}

export function useSendMessage(conversationId: string) {
  const queryClient = useQueryClient()
  const addMessage = useChatStore((s) => s.addMessage)

  return useMutation({
    mutationFn: (data: Parameters<typeof messageService.sendMessage>[1]) =>
      messageService.sendMessage(conversationId, data),
    onSuccess: (response) => {
      addMessage(conversationId, response.data)
      queryClient.invalidateQueries({ queryKey: ['conversations'] })
    },
  })
}

export function useEditMessage(conversationId: string) {
  const updateMessage = useChatStore((s) => s.updateMessage)

  return useMutation({
    mutationFn: ({
      messageId,
      content,
    }: {
      messageId: string
      content: string
    }) => messageService.editMessage(conversationId, messageId, content),
    onSuccess: (response) => {
      updateMessage(conversationId, response.data._id, response.data)
    },
  })
}

export function useDeleteMessage(conversationId: string) {
  const removeMessage = useChatStore((s) => s.removeMessage)

  return useMutation({
    mutationFn: ({
      messageId,
      mode,
    }: {
      messageId: string
      mode: 'sender' | 'everyone'
    }) => messageService.deleteMessage(conversationId, messageId, mode),
    onSuccess: (_, variables) => {
      if (variables.mode === 'sender') {
        removeMessage(conversationId, variables.messageId)
      }
    },
  })
}
