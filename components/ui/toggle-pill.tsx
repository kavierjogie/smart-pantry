import * as React from 'react'
import { cn } from '@/lib/utils'

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  active: boolean
}

export const TogglePill = React.forwardRef<HTMLButtonElement, Props>(
  ({ active, className, type = 'button', ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(
        'min-h-9 rounded-full px-3.5 py-1 text-sm font-medium border-2 transition-colors capitalize',
        active
          ? 'bg-primary text-primary-foreground border-primary'
          : 'bg-card text-foreground border-input hover:bg-accent',
        className
      )}
      {...props}
    />
  )
)
TogglePill.displayName = 'TogglePill'
