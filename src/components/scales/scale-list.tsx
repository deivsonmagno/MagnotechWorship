'use client'

import * as React from 'react'
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Users, 
  MoreHorizontal, 
  Edit, 
  Trash2,
  ChevronRight,
  Music,
  UserCheck,
  Share2
} from 'lucide-react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { BandEvent } from '@/types/events'
import { ScaleFormSheet } from './scale-form-sheet'
import { deleteScale } from '@/app/(dashboard)/escalas/actions'
import { useToast } from '@/hooks/use-toast'
import { shareScaleWhatsApp } from '@/lib/share-utils'

interface ScaleListProps {
  events: any[] // BandEvent with scales
  onRefresh: () => void
  canEdit?: boolean
}

export function ScaleList({ events, onRefresh, canEdit = false }: ScaleListProps) {
  const [selectedEvent, setSelectedEvent] = React.useState<BandEvent | null>(null)
  const [isSheetOpen, setIsSheetOpen] = React.useState(false)
  const { toast } = useToast()

  async function handleDeleteScale(eventId: string) {
    if (!confirm('Deseja realmente excluir toda a escala deste evento?')) return

    try {
      await deleteScale(eventId)
      toast({
        title: 'Escala excluída',
        description: 'A escala do evento foi removida com sucesso.',
      })
      onRefresh()
    } catch (error) {
      console.error(error)
      toast({
        title: 'Erro ao excluir',
        variant: 'destructive',
      })
    }
  }

  if (events.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-card/30 rounded-3xl border-2 border-dashed border-border/20 gap-4">
        <div className="w-16 h-16 rounded-full bg-muted/50 flex items-center justify-center text-muted-foreground/30">
          <Calendar className="w-8 h-8" />
        </div>
        <div className="text-center">
          <h3 className="text-lg font-semibold text-foreground/70">Nenhum evento encontrado</h3>
          <p className="text-sm text-muted-foreground mt-1">Não há eventos cadastrados para o período selecionado.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="grid gap-6">
      {events.map((event) => {
        const scale = event.scales?.[0]
        const memberCount = scale?.scale_members?.length || 0

        return (
          <Card 
            key={event.id} 
            className="overflow-hidden border-border/40 bg-card/40 backdrop-blur-sm hover:bg-card/60 transition-all duration-300 group shadow-sm hover:shadow-md"
          >
            <CardContent className="p-0">
              <div className="flex flex-col md:flex-row">
                {/* Lado Esquerdo: Info do Evento */}
                <div className="p-6 md:w-1/3 bg-muted/30 border-b md:border-b-0 md:border-r border-border/40 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 capitalize px-2 py-0">
                        {event.type}
                      </Badge>
                      <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">
                        {format(new Date(event.date), "EEEE", { locale: ptBR })}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors">
                      {event.title}
                    </h3>
                    <div className="mt-4 space-y-2">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="w-4 h-4 text-primary/60" />
                        {format(new Date(event.date), "dd 'de' MMMM", { locale: ptBR })}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="w-4 h-4 text-primary/60" />
                        {event.time}h
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin className="w-4 h-4 text-primary/60" />
                        {event.location}
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between">
                    <Button 
                      onClick={() => {
                        setSelectedEvent(event)
                        setIsSheetOpen(true)
                      }}
                      className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl shadow-lg shadow-primary/20 flex-1 mr-2"
                    >
                      <UserCheck className="w-4 h-4 mr-2" />
                      {canEdit ? 'Gerenciar Escala' : 'Ver Detalhes'}
                    </Button>
                    
                    <DropdownMenu>
                      <DropdownMenuTrigger>
                        <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-muted/50">
                          <MoreHorizontal className="w-5 h-5" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuItem 
                            onClick={() => shareScaleWhatsApp(event, scale?.scale_members || [])}
                            disabled={!scale || memberCount === 0}
                          >
                            <Share2 className="w-4 h-4 mr-2" />
                            Compartilhar (Zap)
                          </DropdownMenuItem>
                          
                          {canEdit && (
                            <DropdownMenuItem 
                              className="text-destructive focus:text-destructive"
                              onClick={() => handleDeleteScale(event.id)}
                              disabled={!scale}
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Limpar Escala
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                  </div>
                </div>

                {/* Lado Direito: Integrantes Escalados */}
                <div className="p-6 flex-1 bg-background/20 relative">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                      Equipe Escalada
                    </h4>
                    <span className="text-xs font-medium text-primary">
                      {memberCount} integrante{memberCount !== 1 ? 's' : ''}
                    </span>
                  </div>

                  {memberCount > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {scale.scale_members.map((sm: any) => (
                        <div 
                          key={sm.id} 
                          className="flex items-center gap-3 p-2 rounded-lg bg-card/60 border border-border/20 hover:border-primary/20 transition-all hover:translate-x-1"
                        >
                          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary border border-primary/20">
                            <Users className="w-4 h-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold truncate leading-tight">
                              {sm.member?.full_name}
                            </p>
                            <p className="text-[10px] text-muted-foreground flex items-center gap-1 mt-0.5">
                              <Music className="w-2.5 h-2.5" />
                              {sm.instrument?.name}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="h-full min-h-[120px] flex flex-col items-center justify-center text-center opacity-40">
                      <Users className="w-8 h-8 mb-2" />
                      <p className="text-sm font-medium">Ninguém escalado ainda</p>
                      <p className="text-[10px]">Clique em "Gerenciar Escala" para definir a equipe.</p>
                    </div>
                  )}

                  {scale?.notes && (
                    <div className="mt-6 pt-4 border-t border-border/40">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Observações:</p>
                      <p className="text-xs text-muted-foreground line-clamp-2 italic">
                        "{scale.notes}"
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )
      })}

      <ScaleFormSheet 
        open={isSheetOpen}
        onOpenChange={setIsSheetOpen}
        event={selectedEvent}
        onSuccess={onRefresh}
        canEdit={canEdit}
      />
    </div>
  )
}
