import * as React from 'react'
import { Music2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface LogoProps {
  className?: string
  iconClassName?: string
  showText?: boolean
  isCollapsed?: boolean
}

export function Logo({ className, iconClassName, showText = true, isCollapsed = false }: LogoProps) {
  return (
    <div className={cn("flex items-center gap-3 transition-all duration-500", className)}>
      <div className={cn(
        "p-2 rounded-xl bg-primary shadow-lg shadow-primary/20 text-primary-foreground flex items-center justify-center",
        iconClassName
      )}>
        <Music2 className="w-6 h-6" />
      </div>
      {showText && !isCollapsed && (
        <div className="flex flex-col leading-none animate-in fade-in slide-in-from-left-2 duration-500">
          <span className="font-bold text-xl tracking-tight text-foreground uppercase tracking-widest">
            Magnotech
          </span>
          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-primary mt-1">
            Worship
          </span>
        </div>
      )}
    </div>
  )
}
