'use client'

import * as React from 'react'
import { 
  MoreHorizontal, 
  Pencil, 
  Trash2, 
  Calendar,
  Clock,
  MapPin,
  AlertCircle,
  Sparkles
} from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { BandEvent, EventType } from '@/types/events'
import { deleteEvent } from '@/app/(dashboard)/eventos/actions'
import { useToast } from '@/hooks/use-toast'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { cn } from '@/lib/utils'

interface EventsTableProps {
  events: BandEvent[]
  onEdit: (event: BandEvent) => void
  onRefresh: () => void
  canEdit?: boolean
}

const typeStyles: Record<EventType, { label: string, color: string, icon: any }> = {
  culto: { label: 'Ministério', color: 'bg-primary/10 text-primary border-primary/20', icon: Sparkles },
  ensaio: { label: 'Treinamento', color: 'bg-amber-500/10 text-amber-500 border-amber-500/20', icon: Clock },
  reunião: { label: 'Comunhão', color: 'bg-slate-500/10 text-slate-500 border-slate-500/20', icon: Calendar },
  'santa ceia': { label: 'Memorial', color: 'bg-rose-500/10 text-rose-500 border-rose-500/20', icon: Sparkles },
  especial: { label: 'Agenda Especial', color: 'bg-purple-500/10 text-purple-500 border-purple-500/20', icon: Sparkles }
}

export function EventsTable({ events, onEdit, onRefresh, canEdit = false }: EventsTableProps) {
  const [isDeleting, setIsDeleting] = React.useState(false)
  const [eventToDelete, setEventToDelete] = React.useState<BandEvent | null>(null)
  const { toast } = useToast()

  async function handleDelete() {
    if (!eventToDelete) return

    try {
      setIsDeleting(true)
      await deleteEvent(eventToDelete.id)
      toast({
        title: 'Evento removido',
        description: `${eventToDelete.title} foi removido com sucesso da agenda ministerial.`,
      })
      onRefresh()
    } catch (error) {
      console.error(error)
      toast({
        title: 'Erro ao remover',
        description: 'Ocorreu um erro ao excluir o evento.',
        variant: 'destructive',
      })
    } finally {
      setIsDeleting(false)
      setEventToDelete(null)
    }
  }

  return (
    <>
      <div className="rounded-[2.5rem] border border-white/5 bg-slate-950/40 backdrop-blur-xl overflow-hidden shadow-2xl">
        <Table>
          <TableHeader className="bg-white/[0.02]">
            <TableRow className="border-white/5 hover:bg-transparent">
              <TableHead className="w-[320px] px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Designação</TableHead>
              <TableHead className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Natureza</TableHead>
              <TableHead className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Data e Período</TableHead>
              <TableHead className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Horário</TableHead>
              <TableHead className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Localização</TableHead>
              {canEdit && <TableHead className="text-right px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Ações</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {events.length > 0 && events.map((event) => {
              const style = typeStyles[event.type]
              return (
                <TableRow key={event.id} className="border-white/5 hover:bg-primary/[0.03] transition-all duration-300 group">
                  <TableCell className="px-8 py-6">
                    <div className="flex flex-col">
                      <span className="font-black text-white tracking-tight group-hover:text-primary transition-colors text-base">{event.title}</span>
                      {event.description && (
                        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1 opacity-60 leading-none truncate max-w-[250px] italic">
                          {event.description}
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="px-8 py-6">
                    <Badge variant="outline" className={cn("font-black px-3 py-1 rounded-full text-[9px] uppercase tracking-widest shadow-inner", style.color)}>
                      {style.label}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-8 py-6">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-white/[0.03] text-slate-500 border border-white/5 shadow-inner">
                        <Calendar className="w-4 h-4" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-black text-white uppercase tracking-tighter">
                          {format(parseISO(event.date), "dd 'de' MMMM", { locale: ptBR })}
                        </span>
                        <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest mt-0.5">
                          {format(parseISO(event.date), "EEEE", { locale: ptBR })}
                        </span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="px-8 py-6 text-sm font-black text-white tracking-tighter">
                    <div className="flex items-center gap-2 text-slate-400">
                      <Clock className="w-4 h-4 text-primary opacity-60" />
                      {event.time}h
                    </div>
                  </TableCell>
                  <TableCell className="px-8 py-6">
                    <div className="flex items-center gap-2.5 text-xs text-slate-500 font-medium italic">
                      <MapPin className="w-3.5 h-3.5 text-primary opacity-40" />
                      <span className="truncate max-w-[150px]">{event.location}</span>
                    </div>
                  </TableCell>
                  {canEdit && (
                    <TableCell className="text-right px-8 py-6">
                      <div className="flex items-center justify-end gap-2">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          onClick={() => onEdit(event)}
                          className="h-10 w-10 hover:bg-primary/10 hover:text-primary rounded-xl transition-all text-slate-500"
                        >
                          <Pencil className="h-5 w-5" />
                        </Button>
                        
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl hover:bg-white/5 text-slate-500 hover:text-white transition-all">
                              <MoreHorizontal className="w-5 h-5" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-56 mt-2 p-3 border-white/5 shadow-2xl rounded-2xl bg-slate-900/95 backdrop-blur-xl animate-in fade-in zoom-in-95 duration-300">
                            <DropdownMenuLabel className="px-3 py-3 text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 border-b border-white/5 mb-2">Opções Agenda</DropdownMenuLabel>
                            <DropdownMenuItem onClick={() => onEdit(event)} className="rounded-xl h-12 cursor-pointer focus:bg-primary/10 focus:text-primary transition-all font-black text-[10px] uppercase tracking-widest">
                                <Pencil className="mr-3 h-4 w-4" />
                                <span>Editar Detalhes</span>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator className="bg-white/5 mx-2" />
                            <DropdownMenuItem 
                              onClick={() => setEventToDelete(event)} 
                              className="rounded-xl h-12 cursor-pointer text-rose-500 focus:bg-rose-500/10 focus:text-rose-500 transition-all font-black text-[10px] uppercase tracking-widest"
                            >
                              <Trash2 className="mr-3 h-4 w-4" />
                              <span>Remover Evento</span>
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>

      <AlertDialog open={!!eventToDelete} onOpenChange={() => setEventToDelete(null)}>
        <AlertDialogContent className="bg-slate-900 border-white/5 rounded-[2.5rem] p-10 shadow-2xl animate-in zoom-in-95 duration-500">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-2xl font-black text-white tracking-tight">Remover celebração da agenda?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400 font-medium leading-relaxed">
              Você está prestes a remover <span className="font-black text-white italic text-lg decoration-primary/30 underline underline-offset-4">{eventToDelete?.title}</span> do calendário ministerial. Isso afetará todas as escalas vinculadas a este dia.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-6 mt-10">
            <AlertDialogCancel className="h-14 rounded-2xl px-8 border-white/10 bg-white/5 text-white font-black uppercase tracking-widest text-[11px] hover:bg-white/10 transition-all">Manter Agenda</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDelete}
              disabled={isDeleting}
              className="h-14 rounded-2xl px-10 bg-rose-500 hover:bg-rose-600 text-white font-black uppercase tracking-widest text-[11px] shadow-xl shadow-rose-500/20 active:scale-95 transition-all border-none"
            >
              Confirmar Exclusão
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
