import { cn } from '../../utils/cn'

interface BadgeProps {
  count?: number
  className?: string
}

export function Badge({ count, className }: BadgeProps) {
  if (!count || count <= 0) return null

  return (
    <span
      className={cn(
        'flex h-5 min-w-[20px] items-center justify-center rounded-full bg-(--color-primary) px-1.5 text-xs font-medium text-white',
        className
      )}
    >
      {count > 99 ? '99+' : count}
    </span>
  )
}
