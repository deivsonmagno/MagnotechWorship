'use client'

import * as React from 'react'
import { 
  Calendar, 
  Clock, 
  MapPin, 
  CheckCircle2, 
  Circle, 
  AlertTriangle,
  Users,
  ChevronRight,
  ClipboardCheck,
  MoreVertical
} from 'lucide-react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { AttendanceFormSheet } from './attendance-form-sheet'
import { cn } from '@/lib/utils'

interface AttendanceListProps {
  events: any[]
  onRefresh: () => void
  canEdit?: boolean
  onOpenSheet?: (event: any) => void
}

export function AttendanceList({ events, onRefresh, canEdit = false, onOpenSheet }: AttendanceListProps) {
  if (events.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-card/30 rounded-3xl border-2 border-dashed border-border/20 gap-4">
        <div className="w-16 h-16 rounded-full bg-muted/50 flex items-center justify-center text-muted-foreground/30">
          <Calendar className="w-8 h-8" />
        </div>
        <div className="text-center">
          <h3 className="text-lg font-semibold text-foreground/70">Nenhum evento encontrado</h3>
          <p className="text-sm text-muted-foreground mt-1">Não há eventos para preencher presença neste período.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="grid gap-6">
      {events.map((event) => {
        const attendanceList = event.attendance_lists?.[0]
        const status = attendanceList?.status || 'pendente'
        const recordCount = attendanceList?.attendance_records?.[0]?.count || 0
        const isSantaCeia = event.type === 'santa ceia'
        const scaleMemberCount = event.scales?.[0]?.scale_members?.[0]?.count || 0

        return (
          <Card 
            key={event.id} 
            className={cn(
              "overflow-hidden border-border/40 bg-card/40 backdrop-blur-sm transition-all duration-300 group shadow-sm hover:shadow-md",
              isSantaCeia && "ring-1 ring-primary/30 bg-primary/[0.02]"
            )}
          >
            <CardContent className="p-0">
              <div className="flex flex-col md:flex-row items-stretch">
                {/* Lado Esquerdo: Info do Evento */}
                <div className="p-6 md:w-2/3 flex flex-col justify-between">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-3">
                        <Badge 
                          variant={isSantaCeia ? "default" : "outline"}
                          className={cn(
                            "capitalize px-2 py-0",
                            isSantaCeia && "bg-primary font-bold shadow-lg shadow-primary/20"
                          )}
                        >
                          {event.type}
                        </Badge>
                        <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">
                          {format(new Date(event.date), "dd 'de' MMMM", { locale: ptBR })}
                        </span>
                      </div>
                      <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors flex items-center gap-2">
                        {event.title}
                        {status === 'concluída' && (
                          <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                        )}
                      </h3>
                      
                      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Clock className="w-4 h-4 text-primary/60" />
                          {event.time}h
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <MapPin className="w-4 h-4 text-primary/60" />
                          {event.location}
                        </div>
                        {scaleMemberCount > 0 && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Users className="w-4 h-4 text-primary/60" />
                            {scaleMemberCount} escalados
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Lado Direito: Status da Presença */}
                <div className={cn(
                  "p-6 md:w-1/3 border-t md:border-t-0 md:border-l border-border/40 flex flex-col justify-center gap-6",
                  status === 'pendente' ? "bg-muted/10" : "bg-emerald-500/[0.02]"
                )}>
                  <div className="flex flex-col items-center md:items-start">
                    <div className="flex items-center gap-2 mb-1">
                      {status === 'concluída' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      ) : status === 'aberta' ? (
                        <Circle className="w-4 h-4 text-indigo-500 animate-pulse fill-indigo-500/20" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-amber-500" />
                      )}
                      <span className={cn(
                        "text-xs font-bold uppercase tracking-widest",
                        status === 'concluída' ? "text-emerald-600" : 
                        status === 'aberta' ? "text-indigo-600" : "text-amber-600"
                      )}>
                        {status === 'pendente' ? 'Pendente' : 
                         status === 'aberta' ? 'Em Aberto' : 'Concluída'}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-muted-foreground">
                      {status === 'pendente' ? 'Nenhum registro' : `${recordCount} presenças marcadas`}
                    </p>
                  </div>

                  <Button 
                    onClick={() => onOpenSheet?.(event)}
                    variant={status === 'concluída' ? "outline" : "default"}
                    className={cn(
                      "w-full rounded-xl transition-all duration-300",
                      status !== 'concluída' ? "shadow-lg shadow-primary/20" : "border-border/60"
                    )}
                  >
                    <ClipboardCheck className="w-4 h-4 mr-2" />
                    {status === 'pendente' 
                      ? (canEdit ? 'Iniciar Presença' : 'Lista em Espera') 
                      : 'Visualizar Lista'}
                    <ChevronRight className="w-4 h-4 ml-auto opacity-50" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
