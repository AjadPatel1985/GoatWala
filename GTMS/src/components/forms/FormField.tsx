import { type InputHTMLAttributes } from 'react'
import { Input } from '@/components/ui/Input'
import { cn } from '@/utils/cn'

interface FormFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'className'> {
  label: string
  error?: string
  id?: string
  wrapperClassName?: string
  labelClassName?: string
}

export function FormField({
  label,
  error,
  id,
  wrapperClassName,
  labelClassName,
  ...inputProps
}: FormFieldProps) {
  const inputId = id ?? `field-${label.replace(/\s/g, '-').toLowerCase()}`
  return (
    <div className={cn('space-y-1.5', wrapperClassName)}>
      <label
        htmlFor={inputId}
        className={cn(
          'block text-sm font-medium text-primary',
          labelClassName
        )}
      >
        {label}
      </label>
      <Input
        id={inputId}
        error={!!error}
        {...inputProps}
      />
      {error && (
        <p className="text-sm text-red-500" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
