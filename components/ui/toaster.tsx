'use client'

import { Toaster as Sonner } from 'sonner'

export function Toaster() {
  return (
    <Sonner
      position="bottom-right"
      toastOptions={{
        classNames: {
          toast: 'rounded-lg border-2 shadow-md font-sans',
          success: 'border-success/30 bg-success-soft text-success',
          error: 'border-destructive/30 bg-destructive-soft text-destructive',
        },
      }}
    />
  )
}

export { toast } from 'sonner'
