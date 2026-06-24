import type { ReadReceipt as ReadReceiptType } from '../../types/chat'
import { Check, CheckCheck } from 'lucide-react'

interface ReadReceiptProps {
  readBy: ReadReceiptType[]
}

export function ReadReceipt({ readBy }: ReadReceiptProps) {
  if (readBy.length === 0) {
    return <Check className="h-3.5 w-3.5 text-white/50" />
  }

  return (
    <div className="relative group">
      <CheckCheck className="h-3.5 w-3.5 text-blue-300" />
      <div className="absolute bottom-full right-0 mb-1 hidden rounded-lg bg-(--color-bg) px-2 py-1 text-xs text-(--color-text) shadow-lg group-hover:block whitespace-nowrap">
        Seen by {readBy.length} {readBy.length === 1 ? 'person' : 'people'}
      </div>
    </div>
  )
}
