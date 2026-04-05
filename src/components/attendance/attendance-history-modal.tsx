'use client'

import * as React from 'react'
import { 
  Calendar, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Loader2, 
  History,
  FileText
} from 'lucide-react'
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogDescription 
} from '@/components/ui/dialog'
import { getMemberAttendanceHistory } from '@/app/(dashboard)/presenca/actions'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { cn } from '@/lib/utils'

interface AttendanceHistoryModalProps {
  memberId: string | null
  onClose: () => void
}

export function AttendanceHistoryModal({ memberId, onClose }: AttendanceHistoryModalProps) {
  const [isLoading, setIsLoading] = React.useState(false)
  const [history, setHistory] = React.useState<any[]>([])

  React.useEffect(() => {
    async function loadHistory() {
      if (!memberId) return
      setIsLoading(true)
      try {
        const data = await getMemberAttendanceHistory(memberId)
        setHistory(data)
      } catch (error) {
        console.error('Erro ao carregar histórico:', error)
      } finally {
        setIsLoading(false)
      }
    }

    if (memberId) loadHistory()
  }, [memberId])

  return (
    <Dialog open={!!memberId} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg p-0 overflow-hidden border-border/40 bg-card/95 backdrop-blur-md">
        <DialogHeader className="p-6 border-b border-border/40 bg-muted/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center border border-primary/20">
              <History className="w-5 h-5" />
            </div>
            <div>
              <DialogTitle className="text-xl font-bold">Histórico de Presença</DialogTitle>
              <DialogDescription>
                Visualizando registros anteriores deste integrante.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <ScrollArea className="max-h-[400px]">
          <div className="p-6">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-12 gap-3">
                <Loader2 className="w-8 h-8 animate-spin text-primary/50" />
                <p className="text-sm text-muted-foreground font-medium">Buscando registros...</p>
              </div>
            ) : history.length > 0 ? (
              <div className="space-y-4">
                {history.map((record) => {
                  const event = record.attendance_lists?.event
                  const statusInfo = {
                    presente: { color: 'text-emerald-500', bg: 'bg-emerald-500/10', icon: CheckCircle2, label: 'Presente' },
                    ausente: { color: 'text-rose-500', bg: 'bg-rose-500/10', icon: XCircle, label: 'Ausente' },
                    atrasado: { color: 'text-amber-500', bg: 'bg-amber-500/10', icon: Clock, label: 'Atrasado' }
                  }[record.status as 'presente' | 'ausente' | 'atrasado']

                  return (
                    <div 
                      key={record.id} 
                      className="flex items-center gap-4 p-3 rounded-xl bg-muted/20 border border-border/40 hover:bg-muted/40 transition-colors group"
                    >
                      <div className="flex flex-col items-center justify-center w-12 h-12 rounded-lg bg-background border border-border/40 group-hover:scale-105 transition-transform">
                        <Calendar className="w-4 h-4 text-primary/60" />
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-sm font-bold truncate">{event?.title || 'Evento Removido'}</p>
                          <Badge 
                            variant="secondary" 
                            className={cn(
                              "text-[10px] font-bold h-5 px-1.5",
                              statusInfo.bg, statusInfo.color
                            )}
                          >
                            <statusInfo.icon className="w-3 h-3 mr-1" />
                            {statusInfo.label}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-3 text-[10px] text-muted-foreground uppercase font-bold tracking-widest">
                          <span>{event?.date ? format(new Date(event.date), 'dd/MM/yyyy') : '--/--/----'}</span>
                          {record.notes && (
                            <span className="flex items-center gap-1 text-primary/60 truncate max-w-[150px]">
                              <FileText className="w-3 h-3" />
                              {record.notes}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center opacity-30 gap-3">
                <FileText className="w-12 h-12" />
                <p className="text-sm font-medium">Nenhum registro anterior encontrado.</p>
              </div>
            )}
          </div>
        </ScrollArea>

        <div className="p-4 border-t border-border/40 bg-muted/20 text-center">
          <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">
            Total de {history.length} eventos registrados
          </p>
        </div>
      </DialogContent>
    </Dialog>
  )
}
