'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { 
  LayoutDashboard, 
  Users, 
  Calendar, 
  Music, 
  CheckSquare, 
  BarChart3, 
  ChevronLeft, 
  ChevronRight,
  LogOut,
  Sparkles
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { Logo } from './logo'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/components/providers/auth-provider'
import { UserRole } from '@/types/auth'

interface MenuItem {
  icon: any
  label: string
  href: string
  requiredRole: UserRole
}

const menuItems: MenuItem[] = [
  { icon: LayoutDashboard, label: 'Painel do Ministério', href: '/dashboard', requiredRole: 'viewer' },
  { icon: Users, label: 'Integrantes', href: '/integrantes', requiredRole: 'admin' },
  { icon: Calendar, label: 'Agenda Ministerial', href: '/eventos', requiredRole: 'admin' },
  { icon: Music, label: 'Escalas de Louvor', href: '/escalas', requiredRole: 'viewer' },
  { icon: CheckSquare, label: 'Controle de Presença', href: '/presenca', requiredRole: 'leader' },
  { icon: BarChart3, label: 'Inteligência e Dados', href: '/relatorios', requiredRole: 'leader' },
]

export function Sidebar({ isMobile }: { isMobile?: boolean }) {
  const pathname = usePathname()
  const [isCollapsed, setIsCollapsed] = React.useState(false)
  const { hasPermission } = useAuth()
  const router = useRouter()
  const supabase = createClient()

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.refresh()
    router.push('/login')
  }

  const filteredMenuItems = menuItems.filter(item => hasPermission(item.requiredRole))

  return (
    <TooltipProvider delay={0}>
      <aside 
        className={cn(
          "relative h-screen bg-[#080a0f] border-r border-white/5 transition-all duration-500 ease-in-out group z-40 shadow-2xl",
          isMobile ? "w-full border-none shadow-none" : isCollapsed ? "w-20" : "w-72"
        )}
      >
        <div className="flex flex-col h-full py-6">
          {/* Branding Header */}
          <div className={cn(
            "px-6 mb-10 transition-all duration-500 flex flex-col gap-1",
            !isMobile && isCollapsed ? "px-4 items-center" : "px-8"
          )}>
            <div className="flex items-center gap-3">
              <Logo isCollapsed={!isMobile && isCollapsed} />
              {(isMobile || !isCollapsed) && (
                <div className="flex flex-col animate-in fade-in slide-in-from-left-2 duration-700">
                  <span className="text-sm font-black tracking-tighter text-white uppercase italic leading-none">Worship System</span>
                  <div className="flex items-center gap-1 mt-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                    <span className="text-[9px] font-black text-emerald-500/80 uppercase tracking-widest leading-none">v1.2 Premium</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="flex-1 px-4 space-y-2">
            {(isMobile || !isCollapsed) && (
              <p className="px-4 text-[10px] font-black text-white/30 uppercase tracking-[0.3em] mb-4">Menu Principal</p>
            )}
            {filteredMenuItems.map((item) => {
              const isActive = pathname === item.href
              return (
                <Tooltip key={item.href}>
                  <TooltipTrigger asChild>
                    <Link
                      href={item.href}
                      className={cn(
                        "flex items-center h-12 px-4 rounded-2xl transition-all duration-300 group/item relative overflow-hidden",
                        isActive 
                          ? "bg-primary/10 text-primary font-bold primary-glow" 
                          : "text-slate-400 hover:bg-white/5 hover:text-white",
                        !isMobile && isCollapsed ? "justify-center" : "justify-start"
                      )}
                    >
                      <item.icon className={cn(
                        "w-5 h-5 flex-shrink-0 transition-all duration-300 group-hover/item:scale-110 group-hover/item:rotate-3",
                        isActive ? "text-primary filter drop-shadow-[0_0_8px_rgba(var(--primary),0.5)]" : ""
                      )} />
                      {(isMobile || !isCollapsed) && (
                        <span className="ml-3 truncate animate-in fade-in slide-in-from-left-1 duration-500 text-sm">
                          {item.label}
                        </span>
                      )}
                      
                      {isActive && (isMobile || !isCollapsed) && (
                        <>
                          <div className="absolute left-0 w-1 h-6 bg-primary rounded-r-full shadow-[0_0_15px_rgba(var(--primary),0.8)]" />
                          <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-primary/5 to-transparent pointer-events-none" />
                        </>
                      )}
                    </Link>
                  </TooltipTrigger>
                  {!isMobile && isCollapsed && (
                    <TooltipContent side="right" className="bg-[#0f172a] text-white border-white/10 font-bold px-4 py-2 shadow-2xl rounded-xl">
                      {item.label}
                    </TooltipContent>
                  )}
                </Tooltip>
              )
            })}
          </nav>

          {/* Footer Items */}
          <div className="px-4 pt-6 border-t border-white/5 space-y-2">
            {(isMobile || !isCollapsed) && (
              <div className="px-4 mb-4 p-4 rounded-2xl bg-primary/5 border border-primary/10 relative overflow-hidden group/card">
                <div className="absolute top-0 right-0 p-2 opacity-20">
                  <Sparkles className="w-4 h-4 text-primary" />
                </div>
                <p className="text-[10px] font-black text-primary uppercase tracking-widest leading-none">Status do Sistema</p>
                <p className="text-[10px] text-slate-400 mt-2 font-medium">Excelência e Ordem</p>
              </div>
            )}
            
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={handleSignOut}
                  className={cn(
                    "flex items-center w-full h-12 px-4 rounded-2xl transition-all duration-300 text-slate-400 hover:bg-rose-500/10 hover:text-rose-500",
                    !isMobile && isCollapsed ? "justify-center" : "justify-start"
                  )}
                >
                  <LogOut className="w-5 h-5 flex-shrink-0 transition-transform group-hover:translate-x-1" />
                  {(isMobile || !isCollapsed) && <span className="ml-3 truncate font-bold text-sm">Sair do Sistema</span>}
                </button>
              </TooltipTrigger>
              {!isMobile && isCollapsed && (
                <TooltipContent side="right" className="bg-rose-500 text-white border-none font-bold">Encerrar Sessão</TooltipContent>
              )}
            </Tooltip>
          </div>
        </div>

        {/* Collapse Toggle Button */}
        {!isMobile && (
          <Button
            onClick={() => setIsCollapsed(!isCollapsed)}
            variant="ghost"
            size="icon"
            className="absolute -right-3 top-20 h-6 w-6 rounded-full bg-[#080a0f] border border-white/10 shadow-xl hover:bg-primary hover:text-primary-foreground transition-all duration-500 opacity-0 group-hover:opacity-100 z-50 text-white"
          >
            {isCollapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
          </Button>
        )}
      </aside>
    </TooltipProvider>
  )
}
