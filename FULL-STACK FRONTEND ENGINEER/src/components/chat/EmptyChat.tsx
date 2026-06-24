import { MessageSquare } from 'lucide-react'

export function EmptyChat() {
  return (
    <div className="flex h-full flex-col items-center justify-center p-8 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-(--color-primary-light)">
        <MessageSquare className="h-8 w-8 text-(--color-primary)" />
      </div>
      <h2 className="text-xl font-semibold">Select a conversation</h2>
      <p className="mt-2 text-sm text-(--color-text-secondary)">
        Choose a conversation from the sidebar or start a new chat
      </p>
    </div>
  )
}
