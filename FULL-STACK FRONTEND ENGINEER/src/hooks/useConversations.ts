import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { conversationService } from '../services/conversations'
import { useChatStore } from '../store/chatStore'
import type { CreateConversationInput } from '../types/chat'

export function useConversations() {
  const setConversations = useChatStore((s) => s.setConversations)
  return useQuery({
    queryKey: ['conversations'],
    queryFn: async () => {
      const response = await conversationService.getAll()
      setConversations(response.data)
      return response.data
    },
    staleTime: 30 * 1000,
    refetchInterval: 30 * 1000,
  })
}

export function useCreateConversation() {
  const queryClient = useQueryClient()
  const addConversation = useChatStore((s) => s.addConversation)
  return useMutation({
    mutationFn: (data: CreateConversationInput) => conversationService.createOrGetDM(data),
    onSuccess: (response) => {
      addConversation(response.data)
      queryClient.invalidateQueries({ queryKey: ['conversations'] })
    },
  })
}

export function useMarkAsRead() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (conversationId: string) => conversationService.markAsRead(conversationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['conversations'] })
    },
  })
}
