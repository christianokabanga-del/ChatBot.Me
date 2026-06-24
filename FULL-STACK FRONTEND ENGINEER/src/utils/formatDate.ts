import { format, isToday, isYesterday, formatDistanceToNow } from 'date-fns'

export function formatMessageTime(date: string | Date): string {
  const d = new Date(date)
  return format(d, 'h:mm a')
}

export function formatConversationTime(date: string | Date): string {
  const d = new Date(date)
  if (isToday(d)) return format(d, 'h:mm a')
  if (isYesterday(d)) return 'Yesterday'
  return format(d, 'M/d/yyyy')
}

export function formatDateDivider(date: string | Date): string {
  const d = new Date(date)
  if (isToday(d)) return 'Today'
  if (isYesterday(d)) return 'Yesterday'
  return format(d, 'MMMM d, yyyy')
}

export function formatLastSeen(date: string | Date): string {
  const d = new Date(date)
  return formatDistanceToNow(d, { addSuffix: true })
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
}
