import { Sidebar, MobileNav, BottomTabs } from '@/components/navigation'

// Static on purpose: no cookies()/headers() here, so every tab is prerendered and fully prefetched.
// Auth is still enforced per request by proxy.ts; demo state comes from the <html data-demo> flag.
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <MobileNav />
        <main className="flex-1 p-4 pb-24 lg:p-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
        <BottomTabs />
      </div>
    </div>
  )
}
