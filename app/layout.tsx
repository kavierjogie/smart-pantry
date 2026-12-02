import type { Metadata, Viewport } from 'next'
import { Lexend, Bricolage_Grotesque } from 'next/font/google'
import './globals.css'
import { Toaster } from '@/components/ui/toaster'
import { DEMO_COOKIE } from '@/lib/demo'

const lexend = Lexend({ subsets: ['latin'], variable: '--font-lexend', display: 'swap' })
const bricolage = Bricolage_Grotesque({ subsets: ['latin'], variable: '--font-bricolage', display: 'swap' })

export const metadata: Metadata = {
  title: 'Smart Pantry — Recipe Assistant',
  description: 'Track your pantry, reduce waste, and discover recipes based on what you have.',
}

export const viewport: Viewport = {
  themeColor: '#FFFCF5',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    // data-demo is set before first paint so the app layout can stay static (prefetchable) without a demo-badge flash.
    <html lang="en" className={`${lexend.variable} ${bricolage.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `if(document.cookie.split('; ').some(function(c){return c.indexOf('${DEMO_COOKIE}=')===0}))document.documentElement.setAttribute('data-demo','')` }} />
      </head>
      <body>
        {children}
        <Toaster />
      </body>
    </html>
  )
}
