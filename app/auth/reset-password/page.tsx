'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, LoaderCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'
import { exitDemo } from '@/lib/demo'
import { AuthShell, PasswordField, textLinkClass } from '@/components/auth-ui'
import { toast } from 'sonner'

export default function ResetPasswordPage() {
  const [status, setStatus] = useState<'checking' | 'ready' | 'invalid'>('checking')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [saving, setSaving] = useState(false)
  const router = useRouter()

  useEffect(() => {
    // The browser client exchanges the ?code from the email link while it initialises;
    // getSession() waits for that, so no session here means the link is expired, used or from another browser.
    createClient().auth.getSession()
      .then(({ data }) => setStatus(data.session ? 'ready' : 'invalid'))
      .catch(() => setStatus('invalid'))
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (password !== confirm) {
      toast.error('Passwords do not match')
      return
    }
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters')
      return
    }
    setSaving(true)
    try {
      const { error } = await createClient().auth.updateUser({ password })
      if (error) {
        toast.error(error.message)
      } else {
        toast.success('Password updated — you’re signed in.')
        exitDemo()
        router.push('/dashboard')
        router.refresh()
      }
    } finally {
      setSaving(false)
    }
  }

  const backLink = (
    <Link href="/auth/login" className={`inline-flex min-h-11 items-center gap-1.5 ${textLinkClass}`}>
      <ArrowLeft className="h-4 w-4" aria-hidden />
      Back to sign in
    </Link>
  )

  if (status === 'checking') {
    return (
      <AuthShell eyebrow="Password recovery" title="Checking your link…" subtitle="This only takes a moment.">
        <div role="status" className="mt-6 flex justify-center text-muted-foreground">
          <LoaderCircle className="h-6 w-6 animate-spin" aria-label="Checking reset link" />
        </div>
      </AuthShell>
    )
  }

  if (status === 'invalid') {
    return (
      <AuthShell
        eyebrow="Password recovery"
        title="This link has expired"
        subtitle="Reset links work once, for a limited time, and only in the browser where you requested them. Request a fresh one below."
        footer={backLink}
      >
        <Button asChild className="mt-6 h-12 w-full text-base">
          <Link href="/auth/forgot-password">Request a new link</Link>
        </Button>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      eyebrow="Password recovery"
      title="Choose a new password"
      subtitle="Use at least 6 characters. You'll be signed in straight after."
      footer={backLink}
    >
      <form onSubmit={handleSubmit} className="mt-7 space-y-5">
        <PasswordField
          id="password"
          label="New password"
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
          placeholder="At least 6 characters"
        />
        <PasswordField
          id="confirm"
          label="Confirm new password"
          value={confirm}
          onChange={setConfirm}
          autoComplete="new-password"
        />
        <Button type="submit" className="h-12 w-full gap-2 text-base" disabled={saving} aria-busy={saving}>
          {saving && <LoaderCircle className="h-[18px] w-[18px] animate-spin" aria-hidden />}
          {saving ? 'Saving…' : 'Update password'}
        </Button>
      </form>
    </AuthShell>
  )
}
