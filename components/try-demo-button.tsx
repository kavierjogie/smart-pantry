'use client'

import { useRouter } from 'next/navigation'
import { Sparkles, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { enterDemo } from '@/lib/demo'

export function TryDemoButton() {
  const router = useRouter()

  function handleClick() {
    enterDemo()
    router.push('/dashboard')
    router.refresh()
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        or
        <span className="h-px flex-1 bg-border" />
      </div>
      <Button
        type="button"
        variant="outline"
        onClick={handleClick}
        className="group w-full gap-2 border-primary/40 bg-accent text-primary hover:border-primary/40 hover:bg-accent hover:text-primary"
      >
        <Sparkles className="h-4 w-4" />
        Try the demo
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </Button>
      <p className="text-center text-xs text-muted-foreground">No sign-up needed · explore with a sample pantry</p>
    </div>
  )
}
