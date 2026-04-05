'use client'

import { Bell, Search, User, Menu, Sparkles, LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Input } from '@/components/ui/input'
import { signOut } from '@/app/login/actions'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/components/providers/auth-provider'
import { Sidebar } from '@/components/layout/sidebar'

export function Header() {
  const pathname = usePathname()
  const { profile, role, getRoleDisplay, isLoading } = useAuth()
  
  const getPageTitle = () => {
    const paths: Record<string, string> = {
      '/dashboard': 'Painel do Ministério',
      '/integrantes': 'Gestão de Integrantes',
      '/eventos': 'Agenda Ministerial',
      '/escalas': 'Escalas de Louvor',
      '/presenca': 'Controle de Presença',
      '/relatorios': 'Inteligência e Dados',
      '/configuracoes': 'Configurações'
    }
    return paths[pathname] || 'Visão Geral'
  }

  return (
    <header className="h-24 border-b border-white/5 bg-[#080a0f]/80 backdrop-blur-xl px-6 md:px-10 flex items-center justify-between sticky top-0 z-30 transition-all duration-300 shadow-2xl">
      <div className="flex items-center gap-6 flex-1">
        {/* Mobile Menu Trigger */}
        <div className="lg:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="h-12 w-12 rounded-2xl bg-white/5 border border-white/5 text-white hover:bg-primary hover:text-white transition-all">
                <Menu className="w-6 h-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 border-none w-72 bg-[#080a0f]">
              <Sidebar isMobile />
            </SheetContent>
          </Sheet>
        </div>

        <div className="flex flex-col">
          <h2 className="text-xl font-black text-white tracking-tighter leading-tight">
            {getPageTitle()}
          </h2>
          <div className="flex items-center gap-2 mt-0.5">
            <Sparkles className="w-3 h-3 text-primary/60" />
            <div className="flex items-center gap-1.5 text-[9px] font-black text-slate-500 uppercase tracking-[0.3em]">
              <span>Magnotech</span>
              <span className="text-primary/20">•</span>
              <span>Worship Ecosystem</span>
            </div>
          </div>
        </div>

        <div className="hidden lg:flex items-center flex-1 max-w-md relative ml-10">
          <Search className="absolute left-4 w-4 h-4 text-slate-500" />
          <Input 
            placeholder="Pesquisa inteligente..." 
            className="pl-12 bg-white/[0.03] border-white/5 focus:border-primary/40 focus:bg-white/[0.05] w-full rounded-2xl h-12 text-sm text-white font-medium transition-all shadow-inner"
          />
        </div>
      </div>

      <div className="flex items-center gap-4 md:gap-6">
        <Button variant="ghost" size="icon" className="relative text-slate-400 hover:text-primary hover:bg-primary/5 transition-all h-12 w-12 rounded-2xl border border-transparent hover:border-primary/10">
          <Bell className="w-5 h-5" />
          <span className="absolute top-3.5 right-3.5 w-2 h-2 bg-primary rounded-full border-2 border-[#080a0f] shadow-[0_0_10px_rgba(var(--primary),0.5)] animate-pulse" />
        </Button>

        <div className="hidden md:block h-10 w-px bg-white/5" />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-14 flex items-center gap-4 px-3 rounded-2xl hover:bg-white/5 transition-all border border-transparent hover:border-white/5 group">
              <div className="w-10 h-10 rounded-xl bg-primary shadow-2xl flex items-center justify-center text-primary-foreground group-hover:scale-105 transition-transform">
                <User className="w-6 h-6" />
              </div>
              <div className="hidden md:flex flex-col items-start text-left">
                {isLoading ? (
                  <>
                    <div className="h-3 w-20 bg-white/10 animate-pulse rounded" />
                    <div className="h-2 w-16 bg-white/5 animate-pulse rounded mt-2" />
                  </>
                ) : (
                  <>
                    <p className="text-xs font-black text-white leading-none tracking-tight">{profile?.full_name || 'Gestor'}</p>
                    <p className="text-[9px] text-slate-500 mt-1.5 uppercase tracking-[0.2em] font-black italic">
                      {getRoleDisplay(role)}
                    </p>
                  </>
                )}
              </div>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-72 mt-4 p-3 border-white/5 shadow-[0_20px_50px_rgba(0,0,0,0.5)] rounded-[2rem] bg-slate-900/95 backdrop-blur-xl animate-in fade-in zoom-in-95 duration-300">
            <DropdownMenuLabel className="font-normal p-6">
              <div className="flex flex-col space-y-2">
                <div className="flex items-center gap-2">
                    <p className="text-sm font-black text-white">{profile?.full_name || 'Magnotech Worship'}</p>
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                </div>
                <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">{profile?.email || 'Ambiente Seguro'}</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-white/5 mx-3" />
            <div className="p-2 space-y-1">
              <DropdownMenuItem className="rounded-xl h-12 cursor-pointer focus:bg-primary/10 focus:text-primary transition-all font-black text-[10px] uppercase tracking-widest">
                <User className="mr-3 h-4 w-4" />
                <span>Perfil Ministerial</span>
              </DropdownMenuItem>
              <DropdownMenuItem 
                className="rounded-xl h-12 cursor-pointer text-rose-500 focus:bg-rose-500/10 focus:text-rose-500 transition-all font-black text-[10px] uppercase tracking-widest"
                onClick={async () => {
                  await signOut()
                }}
              >
                <LogOut className="mr-3 h-4 w-4" />
                <span>Encerrar Acesso</span>
              </DropdownMenuItem>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
