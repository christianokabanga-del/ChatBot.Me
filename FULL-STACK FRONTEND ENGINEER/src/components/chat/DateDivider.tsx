import { formatDateDivider } from '../../utils/formatDate'

interface DateDividerProps {
  date: string
}

export function DateDivider({ date }: DateDividerProps) {
  return (
    <div className="flex items-center justify-center py-3">
      <div className="flex-1 border-t border-(--color-border)" />
      <span className="mx-4 text-xs font-medium text-(--color-text-muted)">
        {formatDateDivider(date)}
      </span>
      <div className="flex-1 border-t border-(--color-border)" />
    </div>
  )
}
