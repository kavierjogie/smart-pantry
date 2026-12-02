'use client'

// Shared pieces for the /auth pages (login, forgot-password, reset-password).
import { useState } from 'react'
import Link from 'next/link'
import { Eye, EyeOff, Lock } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

// Subtle dot grid on the navy "shelf" surfaces.
export const shelfPattern = {
  backgroundImage: 'radial-gradient(rgb(255 252 245 / 0.07) 1px, transparent 1px)',
  backgroundSize: '22px 22px',
}

export const inputClass =
  'h-12 pl-11 text-base transition-[border-color,box-shadow] duration-200 hover:border-primary/70 focus-visible:border-primary'

export const textLinkClass =
  'font-semibold text-primary underline decoration-highlight decoration-2 underline-offset-4 transition-colors hover:decoration-primary'

export function Field({ id, label, icon: Icon, action, children }: {
  id: string; label: string; icon: React.ElementType; action?: React.ReactNode; children: React.ReactNode
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-foreground">{label}</Label>
      <div className="group relative">
        <Icon
          aria-hidden
          className="pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-primary"
        />
        {children}
      </div>
      {/* After the input so tab order runs field → its action → next control. */}
      {action && <div className="-mb-2 flex justify-end">{action}</div>}
    </div>
  )
}

export function PasswordField({ id, label, value, onChange, autoComplete, placeholder = '••••••••', action }: {
  id: string; label: string; value: string; onChange: (v: string) => void
  autoComplete: string; placeholder?: string; action?: React.ReactNode
}) {
  const [show, setShow] = useState(false)
  return (
    <Field id={id} label={label} icon={Lock} action={action}>
      <Input
        id={id}
        type={show ? 'text' : 'password'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required
        autoComplete={autoComplete}
        className={`${inputClass} pr-12`}
      />
      <button
        type="button"
        onClick={() => setShow(!show)}
        aria-label={show ? 'Hide password' : 'Show password'}
        aria-controls={id}
        className="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-primary"
      >
        {show ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
      </button>
    </Field>
  )
}

/** Label-paper card with the orange jar "lid" tab. */
export function AuthCard({ eyebrow, title, subtitle, children }: {
  eyebrow: string; title: string; subtitle: React.ReactNode; children: React.ReactNode
}) {
  return (
    <div className="relative animate-settle rounded-2xl border-2 border-border bg-card p-6 shadow-[0_24px_48px_-28px_rgb(27_42_65/0.45)] sm:p-8">
      <span aria-hidden className="absolute -top-[11px] left-8 h-2.5 w-20 rounded-t-md bg-highlight" />
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">{eyebrow}</p>
      <h1 className="mt-1 text-3xl font-extrabold text-foreground">{title}</h1>
      <div className="mt-1.5 text-sm text-muted-foreground">{subtitle}</div>
      {children}
    </div>
  )
}

/** Navy brand band with the card overlapping it — used by the secondary auth pages. */
export function AuthShell({ footer, ...card }: React.ComponentProps<typeof AuthCard> & { footer?: React.ReactNode }) {
  return (
    <div className="min-h-dvh">
      <header className="bg-primary px-5 pb-20 pt-6 text-primary-foreground sm:px-10" style={shelfPattern}>
        <div className="mx-auto max-w-[26rem]">
          <Link href="/auth/login" className="inline-block rounded-lg focus-visible:outline-highlight">
            <Brand />
          </Link>
        </div>
      </header>
      <main className="-mt-12 flex justify-center px-4 pb-12 sm:px-6">
        <div className="w-full max-w-[26rem]">
          <AuthCard {...card} />
          {footer && <div className="mt-6 text-center text-sm text-muted-foreground">{footer}</div>}
        </div>
      </main>
    </div>
  )
}

export function Brand({ large = false }: { large?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <JarMark className={large ? 'h-12 w-12' : 'h-10 w-10'} />
      <div>
        <p className={`font-heading font-extrabold leading-none ${large ? 'text-2xl' : 'text-xl'}`}>Smart Pantry</p>
        <p className="mt-1 text-xs text-primary-foreground/75">Pantry · Recipes · Less waste</p>
      </div>
    </div>
  )
}

// Same mark as app/icon.svg, inverted to sit on the navy shelf.
export function JarMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <rect width="32" height="32" rx="7" fill="#FFFCF5" />
      <rect x="9" y="5" width="14" height="4" rx="1.5" fill="#E36A2E" />
      <path d="M8 11.5c0-.8.7-1.5 1.5-1.5h13c.8 0 1.5.7 1.5 1.5V25a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2z" fill="#1B2A41" />
      <rect x="11" y="16" width="10" height="2.4" rx="1.2" fill="#FFFCF5" />
      <rect x="11" y="20.4" width="6.5" height="2.2" rx="1.1" fill="#E36A2E" />
    </svg>
  )
}
