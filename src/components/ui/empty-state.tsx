import * as React from 'react'
import { LucideIcon, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
  className?: string
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  className
}: EmptyStateProps) {
  return (
    <div className={cn(
      "flex flex-col items-center justify-center p-12 text-center rounded-[2.5rem] border border-dashed border-white/10 bg-white/[0.01] animate-in fade-in zoom-in-95 duration-700",
      className
    )}>
      <div className="w-24 h-24 rounded-[2rem] bg-slate-900 flex items-center justify-center mb-6 border border-white/5 shadow-2xl relative group">
        <div className="absolute inset-0 bg-primary/10 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
        <Icon className="w-10 h-10 text-slate-700 group-hover:text-primary transition-colors relative z-10" />
      </div>
      
      <h3 className="text-xl font-black text-white tracking-tight uppercase tracking-[0.1em]">{title}</h3>
      <p className="text-sm text-slate-500 mt-2 max-w-[280px] font-medium leading-relaxed italic">
        "{description}"
      </p>

      {actionLabel && onAction && (
        <Button 
          onClick={onAction}
          className="mt-8 rounded-2xl h-12 px-8 bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground border-none font-black uppercase tracking-widest text-[10px] shadow-sm transition-all active:scale-95"
        >
          <Plus className="w-4 h-4 mr-2" />
          {actionLabel}
        </Button>
      )}
    </div>
  )
}
