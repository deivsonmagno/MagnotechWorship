'use client'

import * as React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Calendar as CalendarIconLucide, Clock, MapPin, Loader2, CalendarDays } from 'lucide-react'
import { 
  Sheet, 
  SheetContent, 
  SheetDescription, 
  SheetHeader, 
  SheetTitle,
  SheetFooter
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Calendar } from '@/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { BandEvent, EventType } from '@/types/events'
import { upsertEvent } from '@/app/(dashboard)/eventos/actions'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

const formSchema = z.object({
  title: z.string().min(3, 'O título deve ter pelo menos 3 caracteres'),
  type: z.enum(['culto', 'ensaio', 'reunião', 'santa ceia', 'especial']),
  date: z.date({
    message: "Selecione uma data",
  }),
  time: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Horário inválido (00:00)'),
  location: z.string().min(3, 'O local deve ter pelo menos 3 caracteres'),
  description: z.string(),
})

type FormValues = z.infer<typeof formSchema>

interface EventFormSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  event?: BandEvent
  onSuccess: () => void
}

export function EventFormSheet({ 
  open, 
  onOpenChange, 
  event, 
  onSuccess
}: EventFormSheetProps) {
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const { toast } = useToast()

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: event?.title || '',
      type: (event?.type as FormValues['type']) || 'culto',
      date: event?.date ? new Date(event.date) : new Date(),
      time: event?.time || '',
      location: event?.location || '',
      description: event?.description || '',
    },
  })

  // Watch for resets
  React.useEffect(() => {
    if (open) {
      form.reset({
        title: event?.title || '',
        type: (event?.type as FormValues['type']) || 'culto',
        date: event?.date ? new Date(event.date) : new Date(),
        time: event?.time || '',
        location: event?.location || '',
        description: event?.description || '',
      })
    }
  }, [open, event, form])

  async function onSubmit(values: FormValues) {
    try {
      setIsSubmitting(true)
      
      const formattedValues = {
        ...values,
        date: format(values.date, 'yyyy-MM-dd')
      }

      await upsertEvent(formattedValues as Partial<BandEvent>, event?.id)
      
      toast({
        title: event ? 'Evento atualizado' : 'Evento cadastrado',
        description: `${values.title} foi ${event ? 'atualizado' : 'cadastrado'} com sucesso.`,
      })
      
      onSuccess()
      onOpenChange(false)
    } catch (error: unknown) {
      console.error(error)
      toast({
        title: 'Erro ao salvar',
        description: 'Ocorreu um erro ao processar sua solicitação.',
        variant: 'destructive',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-xl overflow-y-auto border-l border-border/50 bg-card/95 backdrop-blur-md">
        <SheetHeader className="pb-6 border-b border-border/40">
          <SheetTitle className="text-2xl font-bold flex items-center gap-2">
            <div className="p-2 rounded-lg bg-primary/10 text-primary">
              <CalendarDays className="w-5 h-5" />
            </div>
            {event ? 'Editar Evento' : 'Novo Evento'}
          </SheetTitle>
          <SheetDescription>
            {event 
              ? 'Atualize os detalhes do evento selecionado.' 
              : 'Preencha os campos abaixo para adicionar um novo evento à agenda.'}
          </SheetDescription>
        </SheetHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 py-8">
            {/* Seção: Informações Básicas */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                Informações Básicas
              </h3>
              
              <FormField<FormValues, 'title'>
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Título do Evento</FormLabel>
                    <FormControl>
                      <Input placeholder="Ex: Culto de Adoração" className="bg-background/50 h-11" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField<FormValues, 'type'>
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tipo</FormLabel>
                      <Select 
                        onValueChange={field.onChange} 
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger className="bg-background/50 h-11">
                            <SelectValue placeholder="Selecione o tipo" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="border-border/50 shadow-xl">
                          <SelectItem value="culto">Culto</SelectItem>
                          <SelectItem value="ensaio">Ensaio</SelectItem>
                          <SelectItem value="reunião">Reunião</SelectItem>
                          <SelectItem value="santa ceia">Santa Ceia</SelectItem>
                          <SelectItem value="especial">Especial</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField<FormValues, 'location'>
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Local</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <Input placeholder="Ex: Templo Principal" className="bg-background/50 h-11 pl-10" {...field} />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Seção: Data e Horário */}
            <div className="space-y-4 pt-4 border-t border-border/40">
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                Agendamento
              </h3>

              <div className="grid grid-cols-2 gap-4">
                <FormField<FormValues, 'date'>
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Data</FormLabel>
                      <Popover>
                        <PopoverTrigger>
                          <FormControl>
                            <Button
                              type="button"
                              variant={"outline"}
                              className={cn(
                                "h-11 w-full bg-background/50 pl-3 text-left font-normal",
                                !field.value && "text-muted-foreground"
                              )}
                            >
                              {field.value ? (
                                format(field.value, "PPP", { locale: ptBR })
                              ) : (
                                <span>Selecione a data</span>
                              )}
                              <CalendarIconLucide className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0 border-border/50 shadow-2xl" align="start">
                          <Calendar
                            mode="single"
                            selected={field.value}
                            onSelect={field.onChange}
                            disabled={(date: Date) =>
                              date < new Date(new Date().setHours(0, 0, 0, 0))
                            }
                            initialFocus
                            locale={ptBR}
                          />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField<FormValues, 'time'>
                  control={form.control}
                  name="time"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Horário</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <Input 
                            placeholder="19:30" 
                            className="bg-background/50 h-11 pl-10" 
                            maxLength={5}
                            {...field} 
                            onChange={(e) => {
                              let val = e.target.value.replace(/\D/g, '')
                              if (val.length > 2) val = val.slice(0, 2) + ':' + val.slice(2, 4)
                              field.onChange(val)
                            }}
                          />
                        </div>
                      </FormControl>
                      <FormDescription className="text-[10px]">Formato 24h (00:00)</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Seção: Descrição */}
            <div className="space-y-4 pt-4 border-t border-border/40">
              <FormField<FormValues, 'description'>
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Descrição / Observações</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Detalhes adicionais sobre o evento..." 
                        className="bg-background/50 resize-none h-32" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <SheetFooter className="sticky bottom-0 bg-background/80 backdrop-blur-sm pt-6 border-t border-border/40">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
                className="h-11 px-6 rounded-xl"
              >
                Cancelar
              </Button>
              <Button 
                type="submit" 
                disabled={isSubmitting}
                className="h-11 px-8 rounded-xl shadow-lg shadow-primary/20"
              >
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {event ? 'Salvar Alterações' : 'Cadastrar Evento'}
              </Button>
            </SheetFooter>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  )
}
