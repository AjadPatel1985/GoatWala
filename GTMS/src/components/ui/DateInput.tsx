import { forwardRef } from 'react'
import { cn } from '@/utils/cn'

export interface DateInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'value'> {
  value?: string
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void
  error?: boolean
  label?: string
  id?: string
  /** Value must be yyyy-MM-dd for native date input */
}

export const DateInput = forwardRef<HTMLInputElement, DateInputProps>(
  ({ className, error, label, id, value = '', onChange, ...props }, ref) => {
    const inputId = id ?? (label ? `date-${label.replace(/\s/g, '-').toLowerCase()}` : undefined)

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium text-primary">
            {label}
          </label>
        )}
        <div className="relative">
          <input
            ref={ref}
            type="date"
            id={inputId}
            value={value}
            onChange={onChange}
            className={cn(
              'w-full rounded-xl border bg-white px-4 py-3 text-sm text-primary placeholder:text-text-secondary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-colors [color-scheme:light]',
              error ? 'border-red-500' : 'border-border',
              className
            )}
            {...props}
          />
        </div>
      </div>
    )
  }
)
DateInput.displayName = 'DateInput'
