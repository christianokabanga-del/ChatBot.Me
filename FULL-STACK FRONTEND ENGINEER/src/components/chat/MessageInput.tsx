import { useState, useRef, useCallback, type KeyboardEvent } from 'react'
import { Send, Paperclip, Smile } from 'lucide-react'
import { useSendMessage } from '../../hooks/useMessages'
import { useUploadMessageMedia } from '../../hooks/useUpload'

interface MessageInputProps {
  conversationId: string
  onTypingStart: () => void
  onTypingStop: () => void
}

export function MessageInput({
  conversationId,
  onTypingStart,
  onTypingStop,
}: MessageInputProps) {
  const [text, setText] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const sendMessage = useSendMessage(conversationId)
  const uploadMedia = useUploadMessageMedia()

  const handleTyping = useCallback(() => {
    onTypingStart()
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current)
    typingTimeoutRef.current = setTimeout(() => {
      onTypingStop()
    }, 3000)
  }, [onTypingStart, onTypingStop])

  const handleSend = useCallback(() => {
    const content = text.trim()
    if (!content) return

    sendMessage.mutate(
      { content, messageType: 'text' },
      {
        onSuccess: () => {
          setText('')
          if (textareaRef.current) {
            textareaRef.current.style.height = 'auto'
          }
          onTypingStop()
          if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current)
        },
      }
    )
  }, [text, sendMessage, onTypingStop])

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      const response = await uploadMedia.mutateAsync(file)
      sendMessage.mutate({
        content: text.trim() || undefined,
        messageType: file.type.startsWith('image/')
          ? 'image'
          : file.type.startsWith('video/')
            ? 'video'
            : 'file',
        mediaUrl: response.data.url,
        mediaPublicId: response.data.publicId,
      })
      setText('')
    } catch (error) {
      console.error('Upload failed:', error)
    }

    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const adjustTextareaHeight = () => {
    const textarea = textareaRef.current
    if (textarea) {
      textarea.style.height = 'auto'
      textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`
    }
  }

  return (
    <div className="border-t border-(--color-border) bg-(--color-bg) px-4 py-3">
      <div className="flex items-end gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.txt,.zip"
          className="hidden"
          onChange={handleFileSelect}
        />

        <button
          onClick={() => fileInputRef.current?.click()}
          className="mb-1 rounded-lg p-2 text-(--color-text-secondary) hover:bg-(--color-bg-tertiary) transition-colors"
          title="Attach file"
        >
          <Paperclip className="h-5 w-5" />
        </button>

        <div className="flex-1">
          <textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => {
              setText(e.target.value)
              handleTyping()
              adjustTextareaHeight()
            }}
            onKeyDown={handleKeyDown}
            placeholder="Type a message..."
            rows={1}
            className="max-h-[120px] w-full resize-none rounded-xl border border-(--color-border) bg-(--color-bg-secondary) px-4 py-2.5 text-sm outline-none focus:border-(--color-primary) placeholder:text-(--color-text-muted)"
          />
        </div>

        <button
          onClick={() => {}}
          className="mb-1 rounded-lg p-2 text-(--color-text-secondary) hover:bg-(--color-bg-tertiary) transition-colors"
          title="Add emoji"
        >
          <Smile className="h-5 w-5" />
        </button>

        <button
          onClick={handleSend}
          disabled={!text.trim() || sendMessage.isPending}
          className="mb-1 rounded-lg bg-(--color-primary) p-2 text-white transition-colors hover:bg-(--color-primary-hover) disabled:opacity-50 disabled:cursor-not-allowed"
          title="Send message"
        >
          <Send className="h-5 w-5" />
        </button>
      </div>
    </div>
  )
}
