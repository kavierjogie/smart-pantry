import { notFound } from 'next/navigation'
import Studio from './Studio'

// Development-only Design Preview Studio. Never served in production builds.
// Remove by deleting the app/design-studio folder.
export const metadata = { title: 'Design Preview Studio — Smart Pantry', robots: { index: false } }

export default function DesignStudioPage() {
  if (process.env.NODE_ENV === 'production') notFound()
  return <Studio />
}
