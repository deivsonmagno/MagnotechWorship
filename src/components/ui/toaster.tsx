'use client'

import * as React from 'react'
import { X, CheckCircle2, AlertCircle, Info, AlertTriangle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'

export function Toaster() {
  const { toasts, dismiss } = useToast()

  return (
    <div className="fixed bottom-0 right-0 z-[100] flex flex-col p-6 gap-3 w-full max-w-md pointer-events-none">
      {toasts.map(({ id, title, description, action, variant = 'default', open, onOpenChange }) => {
        if (open === false) return null

        return (
          <div
            key={id}
            className={cn(
              "pointer-events-auto relative flex w-full items-start gap-4 overflow-hidden rounded-2xl border p-4 shadow-2xl transition-all animate-in fade-in slide-in-from-right-8 duration-500",
              variant === 'destructive' 
                ? "bg-destructive/15 border-destructive/20 text-destructive-foreground dark:bg-destructive/20" 
                : "bg-card/90 backdrop-blur-md border-border/40 text-card-foreground"
            )}
          >
            <div className="flex-shrink-0 mt-0.5">
              {variant === 'destructive' ? (
                <AlertCircle className="w-5 h-5 text-destructive" />
              ) : (
                <CheckCircle2 className="w-5 h-5 text-primary" />
              )}
            </div>

            <div className="flex-1 space-y-1">
              {title && <h3 className="font-semibold text-sm leading-none tracking-tight">{title}</h3>}
              {description && <p className="text-xs opacity-80 leading-relaxed">{description}</p>}
              {action && <div className="mt-3">{action}</div>}
            </div>

            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 rounded-lg opacity-50 hover:opacity-100 hover:bg-muted/50 transition-all"
              onClick={() => dismiss(id)}
            >
              <X className="h-3 w-3" />
            </Button>
            
            {/* Animated progress bar for standard toasts */}
            {variant !== 'destructive' && (
              <div className="absolute bottom-0 left-0 h-0.5 bg-primary/20 w-full overflow-hidden">
                <div className="h-full bg-primary animate-[progress_5s_linear_forwards]" />
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
