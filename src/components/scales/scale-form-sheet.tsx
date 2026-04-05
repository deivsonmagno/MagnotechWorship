'use client'

import * as React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { 
  Users, 
  Music, 
  Plus, 
  Trash2, 
  Loader2, 
  AlertCircle,
  Calendar,
  CheckCircle2
} from 'lucide-react'
import { 
  Sheet, 
  SheetContent, 
  SheetDescription, 
  SheetHeader, 
  SheetTitle,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/hooks/use-toast'
import { BandEvent } from '@/types/events'
import { Member, Instrument } from '@/types/members'
import { getMembers, getInstruments } from '@/app/(dashboard)/integrantes/actions'
import { 
  addScaleMember, 
  removeScaleMember, 
  getScaleByEventId,
  updateScaleNotes 
} from '@/app/(dashboard)/escalas/actions'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'

const formSchema = z.object({
  memberId: z.string().min(1, 'Selecione um integrante'),
  instrumentId: z.string().min(1, 'Selecione uma função/instrumento'),
})

interface ScaleFormSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  event: BandEvent | null
  onSuccess: () => void
  canEdit?: boolean
}

export function ScaleFormSheet({ 
  open, 
  onOpenChange, 
  event, 
  onSuccess,
  canEdit = false
}: ScaleFormSheetProps) {
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [isLoading, setIsLoading] = React.useState(true)
  const [members, setMembers] = React.useState<Member[]>([])
  const [instruments, setInstruments] = React.useState<Instrument[]>([])
  const [currentScale, setCurrentScale] = React.useState<any>(null)
  const [notes, setNotes] = React.useState('')
  const { toast } = useToast()

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema) as any,
    defaultValues: {
      memberId: '',
      instrumentId: '',
    },
  })

  // Carregar dados iniciais
  React.useEffect(() => {
    async function loadData() {
      if (!open || !event) return
      
      setIsLoading(true)
      try {
        const [membersData, instrumentsData, scaleData] = await Promise.all([
          getMembers({ status: 'ativo' }),
          getInstruments(),
          getScaleByEventId(event.id)
        ])
        
        setMembers(membersData)
        setInstruments(instrumentsData)
        setCurrentScale(scaleData)
        setNotes(scaleData?.notes || '')
      } catch (error) {
        console.error('Erro ao carregar dados da escala:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [open, event])

  async function onAddMember(values: z.infer<typeof formSchema>) {
    if (!event) return
    
    try {
      setIsSubmitting(true)
      const result = await addScaleMember({
        eventId: event.id,
        memberId: values.memberId,
        instrumentId: values.instrumentId
      })

      if (result.success) {
        toast({
          title: 'Integrante adicionado',
          description: 'O integrante foi escalado com sucesso.',
        })
        form.reset()
        // Recarregar escala
        const updatedScale = await getScaleByEventId(event.id)
        setCurrentScale(updatedScale)
        onSuccess()
      } else {
        toast({
          title: 'Erro ao escalar',
          description: result.error || 'Ocorreu um erro ao processar sua solicitação.',
          variant: 'destructive',
        })
      }
    } catch (error) {
      console.error(error)
    } finally {
      setIsSubmitting(false)
    }
  }

  async function onRemoveMember(scaleMemberId: string) {
    if (!event) return

    try {
      await removeScaleMember(scaleMemberId)
      toast({
        title: 'Integrante removido',
        description: 'O integrante foi removido da escala.',
      })
      // Recarregar escala
      const updatedScale = await getScaleByEventId(event.id)
      setCurrentScale(updatedScale)
      onSuccess()
    } catch (error) {
      console.error(error)
      toast({
        title: 'Erro ao remover',
        description: 'Não foi possível remover o integrante.',
        variant: 'destructive',
      })
    }
  }

  async function onSaveNotes() {
    if (!event) return

    try {
      await updateScaleNotes(event.id, notes)
      toast({
        title: 'Observações salvas',
        description: 'As notas da escala foram atualizadas.',
      })
      onSuccess()
    } catch (error) {
      console.error(error)
      toast({
        title: 'Erro ao salvar notas',
        variant: 'destructive',
      })
    }
  }

  if (!event) return null

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-xl overflow-hidden flex flex-col p-0 border-l border-border/40 bg-card/95 backdrop-blur-md">
        <SheetHeader className="p-6 border-b border-border/40">
          <div className="flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center bg-primary/10 text-primary border border-primary/20`}>
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <SheetTitle className="text-2xl font-bold">
                {canEdit ? 'Gerenciar Escala' : 'Visualizar Escala'}
              </SheetTitle>
              <SheetDescription className="flex items-center gap-2 mt-1">
                {event.title} • {new Date(event.date).toLocaleDateString('pt-BR')}
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <ScrollArea className="flex-1 p-6">
          <div className="space-y-8">
            {/* Seção: Adicionar Integrante */}
            {canEdit && (
              <div className="space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                  Adicionar integrante à Escala
                </h3>
                
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onAddMember as any)} className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end bg-muted/30 p-4 rounded-xl border border-border/40">
                    <FormField
                      control={form.control}
                      name="memberId"
                      render={({ field }: { field: any }) => (
                        <FormItem>
                          <FormLabel className="text-xs">Integrante</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger className="bg-background/50 h-10 border-border/50">
                                <SelectValue placeholder="Selecione um músico" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {members.map(m => (
                                <SelectItem key={m.id} value={m.id}>
                                  {m.full_name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage className="text-[10px]" />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="instrumentId"
                      render={({ field }: { field: any }) => (
                        <FormItem>
                          <FormLabel className="text-xs">Função / Instrumento</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger className="bg-background/50 h-10 border-border/50">
                                <SelectValue placeholder="Selecione a função" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {instruments.map(i => (
                                <SelectItem key={i.id} value={i.id}>
                                  {i.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage className="text-[10px]" />
                        </FormItem>
                      )}
                    />

                    <Button 
                      type="submit" 
                      className="md:col-span-2 w-full h-10 rounded-lg group shadow-md shadow-primary/10"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      ) : (
                        <Plus className="w-4 h-4 mr-2 group-hover:scale-110 transition-transform" />
                      )}
                      Escalar Integrante
                    </Button>
                  </form>
                </Form>
              </div>
            )}

            {canEdit && <Separator className="bg-border/40" />}

            {/* Seção: Integrantes Escalados */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                  Integrantes Escalados
                </h3>
                <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20">
                  {currentScale?.scale_members?.length || 0} integrantes
                </Badge>
              </div>

              {isLoading ? (
                <div className="flex flex-col items-center justify-center p-8 gap-3">
                  <Loader2 className="w-8 h-8 animate-spin text-primary/50" />
                  <p className="text-sm text-muted-foreground">Carregando formação...</p>
                </div>
              ) : currentScale?.scale_members?.length > 0 ? (
                <div className="grid gap-3">
                  {currentScale.scale_members.map((sm: any) => (
                    <div 
                      key={sm.id} 
                      className="flex items-center gap-4 p-3 rounded-xl bg-muted/20 border border-border/40 hover:bg-muted/40 transition-colors group"
                    >
                      <div className="w-10 h-10 rounded-full bg-background flex items-center justify-center border border-border/40 text-primary group-hover:scale-105 transition-transform">
                        <Users className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold truncate text-foreground/90">
                          {sm.member?.full_name}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <Music className="w-3 h-3 text-primary/60" />
                          <span className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
                            {sm.instrument?.name}
                          </span>
                        </div>
                      </div>
                      {canEdit && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg"
                          onClick={() => onRemoveMember(sm.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center p-12 border-2 border-dashed border-border/20 rounded-2xl gap-3 bg-muted/5">
                  <AlertCircle className="w-8 h-8 text-muted-foreground/30" />
                  <div className="text-center">
                    <p className="text-sm font-medium text-muted-foreground">Ninguém escalado ainda</p>
                    <p className="text-[10px] text-muted-foreground/60 mt-1">Selecione um integrante acima para começar.</p>
                  </div>
                </div>
              )}
            </div>

            <Separator className="bg-border/40" />

            {/* Seção: Observações */}
            <div className="space-y-4 pb-8">
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                Observações da Escala
              </h3>
              <div className="space-y-3">
                <Textarea 
                  placeholder={canEdit ? "Instruções para a equipe, repertório previsto, etc..." : "Nenhuma observação extra."}
                  className="bg-background/50 resize-none h-32 border-border/50 rounded-xl"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  readOnly={!canEdit}
                />
                {canEdit && (
                  <Button 
                    variant="outline" 
                    className="w-full border-primary/20 text-primary hover:bg-primary/5 hover:text-primary rounded-lg h-10"
                    onClick={onSaveNotes}
                  >
                    <CheckCircle2 className="w-4 h-4 mr-2" />
                    Salvar Observações
                  </Button>
                )}
              </div>
            </div>
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  )
}
