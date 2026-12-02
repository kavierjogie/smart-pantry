'use client'

import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex select-none items-center justify-center whitespace-nowrap rounded-lg text-sm font-semibold ring-offset-card transition-[background-color,border-color,color,box-shadow,transform] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-[0.98] active:shadow-inner disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-100 disabled:shadow-none',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/85 active:!bg-primary disabled:!bg-border disabled:!text-muted-foreground',
        destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90 active:!bg-destructive disabled:!bg-destructive-soft disabled:!text-destructive',
        outline: 'border-2 border-input bg-card text-foreground hover:bg-accent hover:text-accent-foreground active:!bg-border disabled:!border-border disabled:!bg-muted disabled:!text-muted-foreground',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80 active:!bg-secondary/60 disabled:!bg-muted disabled:!text-muted-foreground',
        ghost: 'hover:bg-accent hover:text-accent-foreground active:!bg-border active:!text-foreground disabled:!bg-muted disabled:!text-muted-foreground',
        link: 'text-primary underline underline-offset-4 decoration-highlight decoration-2 hover:decoration-primary disabled:!bg-muted disabled:!text-muted-foreground',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-9 rounded-md px-3',
        lg: 'h-11 rounded-md px-8',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = 'Button'

export { Button, buttonVariants }
