import { forwardRef, type InputHTMLAttributes } from 'react'
import { cn } from '../../utils/cn'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, id, ...props }, ref) => {
    return (
      <div className="space-y-1">
        {label && (
          <label htmlFor={id} className="block text-sm font-medium text-(--color-text)">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={id}
          className={cn(
            'w-full rounded-lg border bg-(--color-bg) px-3 py-2 text-sm outline-none transition-colors',
            'border-(--color-border) focus:border-(--color-primary) focus:ring-1 focus:ring-(--color-primary)',
            'placeholder:text-(--color-text-muted)',
            error && 'border-(--color-danger) focus:border-(--color-danger) focus:ring-(--color-danger)',
            className
          )}
          {...props}
        />
        {error && <p className="text-xs text-(--color-danger)">{error}</p>}
      </div>
    )
  }
)

Input.displayName = 'Input'
