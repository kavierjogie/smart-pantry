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
    <div className="space-y-4">
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        or explore first
        <span className="h-px flex-1 bg-border" />
      </div>
      <Button
        type="button"
        variant="outline"
        onClick={handleClick}
        className="group h-auto w-full justify-between gap-3 whitespace-normal border-highlight/70 bg-highlight-soft px-3 py-3 text-left text-primary hover:border-highlight hover:bg-highlight-soft hover:text-primary hover:shadow-[0_6px_16px_-8px_rgb(227_106_46/0.6)]"
      >
        <span className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-card">
            <Sparkles className="h-[18px] w-[18px] text-highlight" aria-hidden />
          </span>
          <span>
            <span className="block text-base font-semibold">Try the demo</span>
            <span className="block text-xs font-normal text-muted-foreground">No sign-up needed · sample pantry included</span>
          </span>
        </span>
        <ArrowRight className="h-[18px] w-[18px] shrink-0 transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
      </Button>
    </div>
  )
}
