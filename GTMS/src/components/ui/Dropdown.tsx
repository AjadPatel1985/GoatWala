import { useState, useRef, useEffect } from 'react'
import { cn } from '@/utils/cn'

export interface DropdownItem {
  id: string
  label: string
  onClick?: () => void
  icon?: React.ReactNode
  disabled?: boolean
}

interface DropdownProps {
  trigger: React.ReactNode
  items: DropdownItem[]
  align?: 'left' | 'right'
  className?: string
  direction?: 'down' | 'up'
}

export function Dropdown({
  trigger,
  items,
  align = 'right',
  className,
  direction = 'down',
}: DropdownProps) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div ref={ref} className={cn('relative inline-block', className)}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="focus:outline-none focus:ring-2 focus:ring-primary/20 rounded-lg"
        aria-expanded={open}
        aria-haspopup="true"
      >
        {trigger}
      </button>
      {open && (
        <div
          className={cn(
            'absolute z-50 min-w-[160px] rounded-lg bg-rectangle border border-border shadow-lg py-1',
            direction === 'down' ? 'mt-2 top-full' : 'mb-2 bottom-full',
            align === 'right' ? 'right-0' : 'left-0'
          )}
        >
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              disabled={item.disabled}
              onClick={() => {
                item.onClick?.()
                setOpen(false)
              }}
              className={cn(
                'w-full flex items-center gap-2 px-4 py-2 text-left text-sm text-primary hover:bg-rectangle transition-colors disabled:opacity-50 disabled:cursor-not-allowed',
                item.disabled && 'cursor-not-allowed'
              )}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
