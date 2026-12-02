'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard, Package, BookOpen, ShoppingCart,
  MessageSquare, BarChart3, Library, LogOut, ChefHat, Menu, X, UserCircle, FlaskConical,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'
import { exitDemo } from '@/lib/demo'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'sonner'

const links = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/pantry', label: 'Pantry', icon: Package },
  { href: '/recipes', label: 'Recipes', icon: BookOpen },
  { href: '/shopping', label: 'Shopping List', icon: ShoppingCart },
  { href: '/assistant', label: 'AI Assistant', icon: MessageSquare },
  { href: '/insights', label: 'Insights', icon: BarChart3 },
  { href: '/cookbooks', label: 'Cookbooks', icon: Library },
  { href: '/profile', label: 'Profile', icon: UserCircle },
]

function useIsActive(href: string) {
  const pathname = usePathname()
  return pathname === href || pathname.startsWith(href + '/')
}

// tone="shelf" sits on the navy sidebar; tone="paper" sits on cream surfaces.
function NavLink({ href, label, icon: Icon, onClick, tone = 'paper' }: {
  href: string; label: string; icon: React.ElementType; onClick?: () => void; tone?: 'shelf' | 'paper'
}) {
  const isActive = useIsActive(href)
  return (
    <Link
      href={href}
      onClick={onClick}
      aria-current={isActive ? 'page' : undefined}
      className={cn(
        'flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-highlight',
        isActive
          ? 'bg-card text-primary font-semibold shadow-[inset_4px_0_0_var(--highlight)]'
          : tone === 'shelf'
            ? 'text-primary-foreground/90 hover:bg-primary-foreground/10 hover:text-primary-foreground'
            : 'text-foreground hover:bg-accent'
      )}
    >
      <Icon className="h-5 w-5 shrink-0" aria-hidden />
      {label}
    </Link>
  )
}

function Logo({ size = 'md' }: { size?: 'sm' | 'md' }) {
  return (
    <div className={cn('flex items-center justify-center rounded-lg bg-highlight text-primary', size === 'md' ? 'h-9 w-9' : 'h-8 w-8')}>
      <ChefHat className={size === 'md' ? 'h-5 w-5' : 'h-4 w-4'} aria-hidden />
    </div>
  )
}

function useSignOut(demo: boolean) {
  const router = useRouter()
  return async function handleSignOut() {
    if (demo) {
      exitDemo()
    } else {
      await createClient().auth.signOut()
    }
    router.push('/auth/login')
    router.refresh()
    toast.success(demo ? 'Demo ended — thanks for exploring!' : 'Signed out successfully')
  }
}

function DemoBadge({ className }: { className?: string }) {
  return (
    <span
      title="You're exploring with sample data stored in this browser"
      className={cn('inline-flex items-center gap-1 rounded-md border border-warning/30 bg-warning-soft px-2 py-0.5 text-xs font-semibold text-warning', className)}
    >
      <FlaskConical className="h-3.5 w-3.5" aria-hidden />
      Demo mode
    </span>
  )
}

export function Sidebar({ demo = false }: { demo?: boolean }) {
  const handleSignOut = useSignOut(demo)

  return (
    <aside className="hidden lg:flex flex-col w-64 h-screen sticky top-0 bg-primary text-primary-foreground px-4 py-6 overflow-y-auto">
      <div className="flex items-center gap-3 px-3 mb-8">
        <Logo />
        <div>
          <p className="font-heading text-base font-bold leading-tight">Smart Pantry</p>
          <p className="text-xs text-primary-foreground/85">Recipe Assistant</p>
        </div>
      </div>

      {demo && (
        <div className="mx-1 -mt-4 mb-6 rounded-lg border border-warning/30 bg-warning-soft px-3 py-2.5">
          <DemoBadge className="border-0 bg-transparent px-0 py-0" />
          <p className="text-sm text-foreground mt-1">Exploring with sample data — your changes are saved in this browser.</p>
        </div>
      )}

      <nav className="flex flex-col gap-1 flex-1">
        {links.map((link) => (
          <NavLink key={link.href} {...link} tone="shelf" />
        ))}
      </nav>

      <button
        onClick={handleSignOut}
        className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-primary-foreground/90 hover:bg-primary-foreground/10 hover:text-primary-foreground transition-colors mt-4 focus-visible:outline-highlight"
      >
        <LogOut className="h-5 w-5 shrink-0" aria-hidden />
        {demo ? 'Exit demo' : 'Sign out'}
      </button>
    </aside>
  )
}

export function MobileNav({ demo = false }: { demo?: boolean }) {
  const [open, setOpen] = useState(false)
  const handleSignOut = useSignOut(demo)

  return (
    <>
      <header className="lg:hidden sticky top-0 z-40 flex items-center justify-between border-b bg-card px-4 h-14">
        <div className="flex items-center gap-2">
          <Logo size="sm" />
          <span className="font-heading font-bold text-foreground">Smart Pantry</span>
          {demo && <DemoBadge />}
        </div>
        <button
          onClick={() => setOpen(!open)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          className="flex h-11 w-11 items-center justify-center rounded-lg text-foreground hover:bg-accent"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {open && (
        <div className="lg:hidden fixed inset-0 z-30 bg-black/40" onClick={() => setOpen(false)}>
          <nav
            className="absolute left-0 top-14 bottom-0 w-72 bg-card border-r-2 px-4 py-4 flex flex-col gap-1 shadow-xl overflow-y-auto"
            aria-label="All sections"
            onClick={(e) => e.stopPropagation()}
          >
            {links.map((link) => (
              <NavLink key={link.href} {...link} onClick={() => setOpen(false)} />
            ))}
            <div className="mt-auto pt-4 border-t">
              <button
                onClick={handleSignOut}
                className="w-full flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-foreground hover:bg-destructive-soft hover:text-destructive transition-colors"
              >
                <LogOut className="h-5 w-5 shrink-0" aria-hidden />
                {demo ? 'Exit demo' : 'Sign out'}
              </button>
            </div>
          </nav>
        </div>
      )}
    </>
  )
}

const tabs = [
  { href: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { href: '/pantry', label: 'Pantry', icon: Package },
  { href: '/recipes', label: 'Recipes', icon: BookOpen },
  { href: '/shopping', label: 'Shopping', icon: ShoppingCart },
  { href: '/assistant', label: 'Assistant', icon: MessageSquare },
]

function Tab({ href, label, icon: Icon }: (typeof tabs)[number]) {
  const isActive = useIsActive(href)
  return (
    <Link
      href={href}
      aria-current={isActive ? 'page' : undefined}
      className={cn(
        'flex flex-1 min-h-14 flex-col items-center justify-center gap-0.5 rounded-md text-xs font-medium transition-colors',
        isActive ? 'text-primary font-semibold shadow-[inset_0_3px_0_var(--highlight)] bg-accent' : 'text-muted-foreground hover:text-foreground'
      )}
    >
      <Icon className="h-5 w-5" aria-hidden />
      {label}
    </Link>
  )
}

// Mobile bottom tab bar: the five everyday sections, always one tap away. Everything else lives in the menu.
export function BottomTabs() {
  return (
    <nav aria-label="Main" className="lg:hidden fixed bottom-0 inset-x-0 z-40 flex gap-1 border-t-2 bg-card px-2 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))]">
      {tabs.map((t) => <Tab key={t.href} {...t} />)}
    </nav>
  )
}
