import { ReactNode, useEffect } from 'react'
import { Header } from '@/components/shared/Header'
import { Sidebar } from '@/components/shared/Sidebar'
import { useUIStore } from '@/store/uiStore'
import { useMediaQuery } from '@/hooks/useMediaQuery'

export function AppLayout({ children }: { children: ReactNode }) {
  const sidebarOpen = useUIStore((state) => state.sidebarOpen)
  const setSidebarOpen = useUIStore((state) => state.toggleSidebar)
  const isMobile = useMediaQuery('(max-width: 768px)')


  // Close sidebar on mobile when route changes
  useEffect(() => {
    if (isMobile && sidebarOpen) {
      // Sidebar will be handled as overlay on mobile
    }
  }, [isMobile, sidebarOpen])

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex relative">
        {/* Sidebar overlay for mobile */}
        {isMobile && sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-30"
            onClick={() => setSidebarOpen()}
          />
        )}
        <Sidebar />
        <main
          className={`flex-1 transition-all duration-300 ${isMobile
            ? 'ml-0'
            : sidebarOpen
              ? 'md:ml-64'
              : 'md:ml-16'
            }`}
        >
          <div className="p-3 sm:p-4 md:p-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}

