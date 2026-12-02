'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowRight, ChefHat, Clock, LoaderCircle, Mail, Package } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { createClient } from '@/lib/supabase/client'
import { exitDemo } from '@/lib/demo'
import { TryDemoButton } from '@/components/try-demo-button'
import { toast } from 'sonner'
import { AuthCard, Brand, Field, PasswordField, inputClass, shelfPattern, textLinkClass } from '@/components/auth-ui'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      const supabase = createClient()
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        toast.error(error.message)
      } else {
        exitDemo()
        router.push('/dashboard')
        router.refresh()
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      {/* Mobile / tablet brand band */}
      <header className="bg-primary px-5 pb-14 pt-6 text-primary-foreground sm:px-10 lg:hidden" style={shelfPattern}>
        <Brand />
        <p className="mt-7 font-heading text-[2rem] font-extrabold leading-[1.1] sm:text-5xl">
          <Headline />
        </p>
        <p className="mt-3 max-w-md text-sm text-primary-foreground/80 sm:text-base">
          Track your pantry, catch food before it expires and find recipes you can cook tonight.
        </p>
      </header>

      {/* Form first in the DOM so keyboard users land on it immediately. */}
      <main className="-mt-8 flex justify-center px-4 pb-12 sm:px-6 lg:mt-0 lg:items-center lg:py-12">
        <div className="w-full max-w-[26rem]">
          <AuthCard eyebrow="Sign in" title="Welcome back" subtitle="Your shelf is right where you left it.">
            <form onSubmit={handleLogin} className="mt-7 space-y-5">
              <Field id="email" label="Email address" icon={Mail}>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                  className={inputClass}
                />
              </Field>

              <PasswordField
                id="password"
                label="Password"
                value={password}
                onChange={setPassword}
                autoComplete="current-password"
                action={
                  <Link href="/auth/forgot-password" className={`inline-flex min-h-11 items-center text-sm ${textLinkClass}`}>
                    Forgot password?
                  </Link>
                }
              />

              <Button type="submit" className="group h-12 w-full gap-2 text-base" disabled={loading} aria-busy={loading}>
                {loading ? (
                  <>
                    <LoaderCircle className="h-[18px] w-[18px] animate-spin" aria-hidden />
                    Signing in…
                  </>
                ) : (
                  <>
                    Sign in
                    <ArrowRight className="h-[18px] w-[18px] transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
                  </>
                )}
              </Button>
            </form>

            <div className="mt-5">
              <TryDemoButton />
            </div>
          </AuthCard>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            New to Smart Pantry?{' '}
            <Link
              href="/auth/signup"
              className={`inline-flex min-h-11 items-center ${textLinkClass}`}
            >
              Create a free account
            </Link>
          </p>
        </div>
      </main>

      {/* Desktop storytelling panel */}
      <aside
        className="relative hidden overflow-hidden bg-primary text-primary-foreground lg:order-first lg:flex lg:min-h-dvh lg:flex-col lg:justify-between lg:gap-8 lg:p-12 xl:p-16"
        style={shelfPattern}
      >
        <Brand large />

        <div>
          <h2 className="max-w-xl text-[2.6rem] font-extrabold leading-[1.05] xl:text-[3.25rem] 2xl:text-6xl">
            <Headline />
          </h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-primary-foreground/80">
            Smart Pantry tracks what&apos;s on your shelves, flags what to use first, and turns it into recipes you can cook tonight.
          </p>
          <ShelfScene />
        </div>

        <ul className="grid max-w-xl grid-cols-3 gap-4 border-t border-primary-foreground/15 pt-6 text-sm text-primary-foreground/85">
          {[
            { icon: Package, label: 'Track your shelf' },
            { icon: Clock, label: 'Use what expires first' },
            { icon: ChefHat, label: 'Cook from what you have' },
          ].map(({ icon: Icon, label }) => (
            <li key={label} className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary-foreground/10">
                <Icon className="h-4 w-4 text-highlight" aria-hidden />
              </span>
              {label}
            </li>
          ))}
        </ul>
      </aside>
    </div>
  )
}

function Headline() {
  return (
    <>
      Cook what you have.
      <br />
      Waste{' '}
      <span className="underline decoration-highlight decoration-[0.12em] underline-offset-[0.14em]">nothing</span>.
    </>
  )
}

const JARS = [
  { name: 'Rice', fill: '#F4EBDA', level: 70, height: 132 },
  { name: 'Lentils', fill: '#B9612F', level: 45, height: 108 },
  { name: 'Pasta', fill: '#D9B26F', level: 82, height: 152, xlOnly: true },
  { name: 'Passata', fill: '#A8321C', level: 58, height: 120, useFirst: true },
]

// Decorative illustration: the copy above carries the meaning for screen readers.
function ShelfScene() {
  return (
    <div aria-hidden className="relative mt-10 h-[17rem] max-w-xl select-none">
      <div
        className="absolute left-0 top-2 flex animate-settle items-center gap-2 rounded-md bg-card px-3 py-1.5 text-xs font-semibold text-primary shadow-lg"
        style={{ animationDelay: '360ms' }}
      >
        <span className="h-2 w-2 rounded-full bg-highlight" />
        Passata · use within 3 days
      </div>

      {/* Jars on the shelf */}
      <div className="absolute bottom-4 left-0 flex items-end gap-2">
        {JARS.map((jar, i) => (
          <div key={jar.name} className={`${jar.xlOnly ? "hidden xl:flex" : "flex"} w-[4.5rem] animate-settle flex-col items-center`} style={{ animationDelay: `${80 + i * 60}ms` }}>
            <div className={`h-3 w-12 rounded-t-md ${jar.useFirst ? 'bg-highlight' : 'bg-primary-foreground/80'}`} />
            <div
              className="relative w-full overflow-hidden rounded-b-2xl rounded-t-md border-2 border-primary-foreground/35 bg-primary-foreground/[0.06]"
              style={{ height: jar.height }}
            >
              <div className="absolute inset-x-0 bottom-0" style={{ height: `${jar.level}%`, background: jar.fill }} />
              <span className="absolute inset-x-1 top-[38%] rounded-sm bg-card py-1 text-center text-[0.65rem] font-bold uppercase text-primary">
                {jar.name}
              </span>
            </div>
          </div>
        ))}
      </div>
      <div className="absolute inset-x-0 bottom-1.5 h-2.5 rounded-sm bg-border" />
      <div className="absolute inset-x-2 bottom-0 h-1.5 rounded-b-sm bg-input" />

      {/* Matched recipe */}
      <div
        className="absolute right-0 top-0 w-48 rotate-[2deg] animate-settle rounded-xl bg-card p-2 text-primary shadow-2xl xl:w-56 2xl:w-60"
        style={{ animationDelay: '300ms' }}
      >
        <div className="relative h-28 overflow-hidden rounded-lg bg-muted xl:h-32">
          <Image
            src="https://www.themealdb.com/images/media/meals/g373701551450225.jpg"
            alt=""
            fill
            sizes="240px"
            className="object-cover"
            // Browser loads it straight from TheMealDB: no server round-trip that can fail on a flaky network.
            unoptimized
            loading="eager"
          />
          <span className="absolute left-2 top-2 rounded-sm bg-card px-2 py-0.5 text-[0.7rem] font-bold uppercase tracking-wide">
            Cook tonight
          </span>
        </div>
        <div className="px-1.5 pb-1 pt-2.5">
          <p className="font-heading text-lg font-extrabold leading-tight">Shakshuka</p>
          <p className="mt-0.5 text-xs text-muted-foreground">6 of 7 ingredients on your shelf</p>
          <div className="mt-2 flex gap-1">
            {Array.from({ length: 7 }, (_, i) => (
              <span key={i} className={`h-1.5 flex-1 rounded-full ${i < 6 ? 'bg-success' : 'bg-border'}`} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
