import { Sidebar } from '@/components/layout/sidebar'
import { Header } from '@/components/layout/header'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex h-screen overflow-hidden bg-[#080a0f]">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block">
        <Sidebar aria-label="Navegação Desktop" />
      </div>

      <div className="flex flex-col flex-1 overflow-hidden relative">
        {/* Subtle background glow for the whole content area */}
        <div className="absolute top-0 left-0 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px] opacity-20 pointer-events-none select-none z-0" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-emerald-500/5 rounded-full blur-[100px] opacity-10 pointer-events-none select-none z-0" />
        
        <Header />
        
        <main className="flex-1 overflow-y-auto p-4 md:p-10 relative z-10 scrollbar-thin scrollbar-thumb-white/5 scrollbar-track-transparent">
          <div className="max-w-[1600px] mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
