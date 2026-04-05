'use client'

import * as React from 'react'
import { 
  Users, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  AlertCircle, 
  Loader2, 
  Plus, 
  Import,
  History,
  Lock,
  Unlock,
  Save,
  Trash2,
  Share2
} from 'lucide-react'
import { format } from 'date-fns'
import { 
  Sheet, 
  SheetContent, 
  SheetDescription, 
  SheetHeader, 
  SheetTitle,
  SheetFooter
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { useToast } from '@/hooks/use-toast'
import { 
  getAttendanceDetails, 
  upsertAttendanceRecord, 
  importScaleToAttendance,
  finalizeAttendanceList,
  reopenAttendanceList
} from '@/app/(dashboard)/presenca/actions'
import { getMembers } from '@/app/(dashboard)/integrantes/actions'
import { Member } from '@/types/members'
import { AttendanceStatus, AttendanceListStatus } from '@/types/attendance'
import { cn } from '@/lib/utils'
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select'
import { AttendanceHistoryModal } from './attendance-history-modal'
import { shareAttendanceWhatsApp } from '@/lib/share-utils'

interface AttendanceFormSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  event: any | null
  onSuccess: () => void
  canEdit?: boolean
}

export function AttendanceFormSheet({ 
  open, 
  onOpenChange, 
  event, 
  onSuccess,
  canEdit = false
}: AttendanceFormSheetProps) {
  const [isLoading, setIsLoading] = React.useState(true)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [details, setDetails] = React.useState<any>(null)
  const [allMembers, setAllMembers] = React.useState<Member[]>([])
  const [selectedMemberToAdd, setSelectedMemberToAdd] = React.useState<string | null>(null)
  const [historyMemberId, setHistoryMemberId] = React.useState<string | null>(null)
  const { toast } = useToast()

  const loadDetails = React.useCallback(async () => {
    if (!event) return
    setIsLoading(true)
    try {
      const [attendanceData, membersData] = await Promise.all([
        getAttendanceByEvent(event.id),
        getMembers({ status: 'ativo' })
      ])
      setDetails(attendanceData)
      setAllMembers(membersData)
    } catch (error) {
      console.error('Erro ao carregar presença:', error)
    } finally {
      setIsLoading(false)
    }
  }, [event])

  // Helper because action name in code above is slightly different
  async function getAttendanceByEvent(id: string) {
    return await getAttendanceDetails(id)
  }

  React.useEffect(() => {
    if (open) loadDetails()
  }, [open, loadDetails])

  const list = details?.attendance_lists?.[0]
  const records = list?.attendance_records || []
  const isFinalized = list?.status === 'concluída'

  async function handleImportScale() {
    if (!event) return
    setIsSubmitting(true)
    try {
      const result = await importScaleToAttendance(event.id)
      if (result.success) {
        toast({ title: 'Escala Importada', description: 'Integrantes da escala foram adicionados à lista.' })
        loadDetails()
        onSuccess()
      } else {
        toast({ title: 'Erro ao importar', description: result.error, variant: 'destructive' })
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleAddManualMember() {
    if (!event || !selectedMemberToAdd) return
    setIsSubmitting(true)
    try {
      const result = await upsertAttendanceRecord({
        eventId: event.id,
        memberId: selectedMemberToAdd,
        status: 'presente'
      })
      if (result.success) {
        setSelectedMemberToAdd(null)
        loadDetails()
        onSuccess()
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleUpdateStatus(memberId: string, status: AttendanceStatus) {
    if (!event || isFinalized || !canEdit) return
    try {
      await upsertAttendanceRecord({
        eventId: event.id,
        memberId,
        status
      })
      // Local optimistic update for speed
      setDetails((prev: any) => ({
        ...prev,
        attendance_lists: [{
          ...prev.attendance_lists[0],
          attendance_records: prev.attendance_lists[0].attendance_records.map((r: any) => 
            r.member_id === memberId ? { ...r, status } : r
          )
        }]
      }))
      onSuccess()
    } catch (error) {
      console.error(error)
      toast({ title: 'Erro ao atualizar', variant: 'destructive' })
    }
  }

  async function handleUpdateNotes(memberId: string, notes: string) {
    if (!event || isFinalized || !canEdit) return
    try {
      const record = records.find((r: any) => r.member_id === memberId)
      await upsertAttendanceRecord({
        eventId: event.id,
        memberId,
        status: record?.status || 'presente',
        notes
      })
      onSuccess()
    } catch (error) {
      console.error(error)
    }
  }

  async function handleFinalize() {
    if (!event) return
    setIsSubmitting(true)
    try {
      await finalizeAttendanceList(event.id)
      toast({ title: 'Lista Finalizada', description: 'A presença foi concluída com sucesso.' })
      loadDetails()
      onSuccess()
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleReopen() {
    if (!event) return
    setIsSubmitting(true)
    try {
      await reopenAttendanceList(event.id)
      toast({ title: 'Lista Reaberta', description: 'Agora você pode editar os registros de presença.' })
      loadDetails()
      onSuccess()
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!event) return null

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-2xl overflow-hidden flex flex-col p-0 border-l border-border/40 bg-card/95 backdrop-blur-md">
        <SheetHeader className="p-6 border-b border-border/40">
          <div className="flex items-center gap-4">
            <div className={cn(
              "w-12 h-12 rounded-xl flex items-center justify-center border transition-all duration-500",
              event.type === 'santa ceia' ? "bg-primary shadow-lg shadow-primary/20 text-primary-foreground border-primary" : "bg-primary/10 text-primary border-primary/20"
            )}>
              <Users className="w-6 h-6" />
            </div>
            <div className="flex-1 min-w-0">
              <SheetTitle className="text-2xl font-bold truncate">{event.title}</SheetTitle>
              <SheetDescription className="flex items-center gap-4 mt-1">
                <span>{format(new Date(event.date), 'dd/MM/yyyy')} • {event.time}h</span>
                {isFinalized && (
                  <Badge className="bg-emerald-500/10 text-emerald-500 border-emerald-500/20 hover:bg-emerald-500/20">
                    <CheckCircle2 className="w-3 h-3 mr-1" /> Concluída
                  </Badge>
                )}
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <ScrollArea className="flex-1">
          <div className="p-6 space-y-8">
            {/* Ações Rápidas */}
            {!isFinalized && canEdit && (
              <div className="flex flex-col md:flex-row gap-4 p-4 rounded-2xl bg-muted/30 border border-border/40">
                <div className="flex-1 flex gap-2">
                  <Select value={selectedMemberToAdd || ''} onValueChange={setSelectedMemberToAdd}>
                    <SelectTrigger className="bg-background/50 border-border/50 h-10">
                      <SelectValue placeholder="Adicionar integrante manual..." />
                    </SelectTrigger>
                    <SelectContent>
                      {allMembers.filter(m => !records.some((r: any) => r.member_id === m.id)).map(m => (
                        <SelectItem key={m.id} value={m.id}>{m.full_name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button size="icon" className="h-10 w-10 shrink-0" onClick={handleAddManualMember} disabled={!selectedMemberToAdd || isSubmitting}>
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                
                <Separator orientation="vertical" className="hidden md:block h-10" />
                
                <Button 
                  variant="outline" 
                  className="rounded-xl border-primary/20 text-primary hover:bg-primary/5 h-10"
                  onClick={handleImportScale}
                  disabled={isSubmitting}
                >
                  <Import className="w-4 h-4 mr-2" />
                  Importar da Escala
                </Button>
              </div>
            )}

            {/* Listagem de Integrantes */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
                  Lista de Chamada
                </h3>
                <span className="text-[10px] text-muted-foreground bg-muted p-1 px-2 rounded-full font-bold">
                  {records.length} NO TOTAL
                </span>
              </div>

              {isLoading ? (
                <div className="flex flex-col items-center justify-center p-12 gap-3">
                  <Loader2 className="w-8 h-8 animate-spin text-primary/50" />
                  <p className="text-sm text-muted-foreground">Carregando lista...</p>
                </div>
              ) : records.length > 0 ? (
                <div className="grid gap-3">
                  {records.map((record: any) => (
                    <div 
                      key={record.id} 
                      className="flex flex-col p-4 rounded-xl bg-card border border-border/40 shadow-sm transition-all hover:bg-accent/5"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center border border-primary/20">
                            <Users className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-sm font-bold leading-none">{record.member?.full_name}</p>
                            <p className="text-[10px] text-muted-foreground mt-1">Integrante Ativo</p>
                          </div>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="h-8 px-2 text-primary hover:bg-primary/10" 
                          onClick={() => setHistoryMemberId(record.member_id)}
                        >
                          <History className="w-3.5 h-3.5 mr-1" />
                          Histórico
                        </Button>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className={cn(
                          "grid grid-cols-3 gap-1 p-1 rounded-lg bg-muted/30 border border-border/20 flex-1",
                          (isFinalized || !canEdit) && "opacity-60 pointer-events-none"
                        )}>
                          {[
                            { value: 'presente', label: 'Presente', icon: CheckCircle2, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
                            { value: 'ausente', label: 'Ausente', icon: XCircle, color: 'text-rose-500', bg: 'bg-rose-500/10' },
                            { value: 'atrasado', label: 'Atrasado', icon: Clock, color: 'text-amber-500', bg: 'bg-amber-500/10' }
                          ].map((option) => (
                            <button
                              key={option.value}
                              onClick={() => handleUpdateStatus(record.member_id, option.value as AttendanceStatus)}
                              className={cn(
                                "flex items-center justify-center gap-1.5 py-1.5 rounded-md text-[10px] font-bold transition-all",
                                record.status === option.value ? `${option.bg} ${option.color} ring-1 ring-inset ring-current` : "text-muted-foreground hover:bg-muted/50"
                              )}
                            >
                              <option.icon className="w-3.5 h-3.5" />
                              {option.label}
                            </button>
                          ))}
                        </div>
                        <div className="flex-1">
                          <input 
                            placeholder="Observação..."
                            className="w-full text-xs bg-transparent border-b border-border/40 focus:border-primary outline-none px-1 py-2 italic text-muted-foreground"
                            defaultValue={record.notes || ''}
                            onBlur={(e) => handleUpdateNotes(record.member_id, e.target.value)}
                            disabled={isFinalized || !canEdit}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center p-12 border-2 border-dashed border-border/20 rounded-3xl bg-muted/5 gap-3">
                  <AlertCircle className="w-10 h-10 text-muted-foreground/30" />
                  <div className="text-center">
                    <p className="text-sm font-semibold text-muted-foreground">Lista de presença vazia</p>
                    <p className="text-xs text-muted-foreground/60 mt-1">Importe da escala ou adicione manualmente.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </ScrollArea>

        <SheetFooter className="p-6 border-t border-border/40 bg-background/50 backdrop-blur-sm">
          <div className="w-full flex gap-3">
            <Button 
               variant="outline" 
               size="icon" 
               className="h-12 w-12 shrink-0 rounded-xl border-border/40 hover:bg-primary/5 hover:text-primary transition-all group"
               onClick={() => shareAttendanceWhatsApp(event, records)}
               disabled={records.length === 0}
            >
              <Share2 className="w-5 h-5 group-hover:scale-110 transition-transform" />
            </Button>

            {canEdit && (
              !isFinalized ? (
                <Button 
                  className="flex-1 h-12 rounded-xl text-md font-bold shadow-xl shadow-primary/20 group"
                  onClick={handleFinalize}
                  disabled={isSubmitting || records.length === 0}
                >
                  <Lock className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
                  Finalizar Lista
                </Button>
              ) : (
                <Button 
                  variant="outline"
                  className="flex-1 h-12 rounded-xl border-dashed border-primary/20 text-primary hover:bg-primary/5"
                  onClick={handleReopen}
                  disabled={isSubmitting}
                >
                  <Unlock className="w-5 h-5 mr-2" />
                  Reabrir para Edição
                </Button>
              )
            )}
          </div>
        </SheetFooter>
      </SheetContent>

      <AttendanceHistoryModal 
        memberId={historyMemberId} 
        onClose={() => setHistoryMemberId(null)} 
      />
    </Sheet>
  )
}
