'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, LoaderCircle, Mail, MailCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { createClient } from '@/lib/supabase/client'
import { AuthShell, Field, inputClass, textLinkClass } from '@/components/auth-ui'
import { toast } from 'sonner'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    try {
      const supabase = createClient()
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      })
      if (error) toast.error(error.message)
      else setSent(true)
    } catch {
      toast.error('Could not reach the server. Check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  const backLink = (
    <Link href="/auth/login" className={`inline-flex min-h-11 items-center gap-1.5 ${textLinkClass}`}>
      <ArrowLeft className="h-4 w-4" aria-hidden />
      Back to sign in
    </Link>
  )

  if (sent) {
    return (
      <AuthShell
        eyebrow="Check your inbox"
        title="Reset link sent"
        subtitle={
          // Same message whether or not the account exists, so the form can't be used to probe for emails.
          <p role="status">
            If an account exists for <strong className="font-semibold text-foreground">{email}</strong>, you&apos;ll get an
            email with a link to choose a new password. Open it in this browser.
          </p>
        }
        footer={backLink}
      >
        <div className="mt-6 flex items-start gap-3 rounded-lg bg-success-soft p-4 text-sm text-success">
          <MailCheck className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
          <p>Nothing there after a few minutes? Check your spam folder, or send it again.</p>
        </div>
        <Button variant="outline" className="mt-5 h-12 w-full text-base" onClick={() => setSent(false)}>
          Use a different email
        </Button>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      eyebrow="Password recovery"
      title="Forgot your password?"
      subtitle="Enter the email you signed up with and we'll send you a link to reset it."
      footer={backLink}
    >
      <form onSubmit={handleSubmit} className="mt-7 space-y-5">
        <Field id="email" label="Email address" icon={Mail}>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
            autoComplete="email"
            autoFocus
            className={inputClass}
          />
        </Field>
        <Button type="submit" className="h-12 w-full gap-2 text-base" disabled={loading} aria-busy={loading}>
          {loading && <LoaderCircle className="h-[18px] w-[18px] animate-spin" aria-hidden />}
          {loading ? 'Sending link…' : 'Send reset link'}
        </Button>
      </form>
    </AuthShell>
  )
}
