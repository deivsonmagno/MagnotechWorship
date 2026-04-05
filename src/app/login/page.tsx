import { Suspense } from 'react'
import { LoginForm } from '@/components/auth/login-form'

export default function LoginPage() {
  return (
    <main className="relative min-h-screen flex items-center justify-center p-6 sm:p-12 overflow-hidden bg-background">
      {/* Premium Background Effects */}
      <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/4 w-[800px] h-[800px] bg-primary/20 rounded-full blur-[120px] opacity-30 select-none pointer-events-none" />
      <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/4 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[100px] opacity-20 select-none pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#1f2937_1px,transparent_1px)] [background-size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-20 select-none pointer-events-none" />

      <div className="relative z-10 w-full flex flex-col items-center gap-8 animate-in fade-in slide-in-from-bottom-4 duration-1000 ease-out">
        <Suspense fallback={<div className="w-full max-w-md h-[450px] bg-card/50 animate-pulse rounded-2xl" />}>
          <LoginForm />
        </Suspense>
        
        <footer className="text-muted-foreground text-xs font-medium tracking-wide flex items-center gap-4 opacity-60">
          <span>&copy; 2026 Banda V1.0</span>
          <span>&bull;</span>
          <span>Gestão de Ministérios</span>
        </footer>
      </div>
    </main>
  )
}
