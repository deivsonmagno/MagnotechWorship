'use client'

import * as React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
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
import { Checkbox } from '@/components/ui/checkbox'
import { Textarea } from '@/components/ui/textarea'
import { Member, Instrument } from '@/types/members'
import { upsertMember } from '@/app/(dashboard)/integrantes/actions'
import { useToast } from '@/hooks/use-toast'
import { Loader2, Music2, User } from 'lucide-react'

const formSchema = z.object({
  full_name: z.string().min(3, 'O nome deve ter pelo menos 3 caracteres'),
  photo_url: z.string(),
  phone: z.string().regex(/^\(\d{2}\) \d{4,5}-\d{4}$/, 'Formato esperado: (00) 00000-0000').or(z.literal('')),
  main_instrument_id: z.string().min(1, 'Selecione um instrumento principal'),
  secondary_instrument_ids: z.array(z.string()),
  is_assiduous: z.boolean(),
  status: z.enum(['ativo', 'inativo']),
  notes: z.string(),
})

type FormValues = z.infer<typeof formSchema>

interface MemberFormSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  member?: Member
  instruments: Instrument[]
  onSuccess: () => void
}

export function MemberFormSheet({ 
  open, 
  onOpenChange, 
  member, 
  instruments,
  onSuccess
}: MemberFormSheetProps) {
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const { toast } = useToast()

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      full_name: member?.full_name || '',
      photo_url: member?.photo_url || '',
      phone: member?.phone || '',
      main_instrument_id: member?.main_instrument_id || '',
      secondary_instrument_ids: member?.secondary_instruments?.map(i => i.id) || [],
      is_assiduous: member?.is_assiduous || false,
      status: member?.status || 'ativo',
      notes: member?.notes || '',
    },
  })

  // Watch main instrument to exclude it from secondary options
  const mainInstrumentId = form.watch('main_instrument_id')

  // Effect to reset form when member or open state changes
  React.useEffect(() => {
    if (open) {
      form.reset({
        full_name: member?.full_name || '',
        photo_url: member?.photo_url || '',
        phone: member?.phone || '',
        main_instrument_id: member?.main_instrument_id || '',
        secondary_instrument_ids: member?.secondary_instruments?.map(i => i.id) || [],
        is_assiduous: member?.is_assiduous || false,
        status: member?.status || 'ativo',
        notes: member?.notes || '',
      })
    }
  }, [open, member, form])

  async function onSubmit(values: FormValues) {
    try {
      setIsSubmitting(true)
      await upsertMember(values, member?.id)
      
      toast({
        title: member ? 'Integrante atualizado' : 'Integrante cadastrado',
        description: `${values.full_name} foi ${member ? 'atualizado' : 'cadastrado'} com sucesso.`,
      })
      
      onSuccess()
      onOpenChange(false)
      form.reset()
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
              <User className="w-5 h-5" />
            </div>
            {member ? 'Editar Integrante' : 'Novo Integrante'}
          </SheetTitle>
          <SheetDescription>
            {member 
              ? 'Atualize os dados e instrumentos do integrante selecionado.' 
              : 'Preencha os campos abaixo para cadastrar um novo integrante no ministério.'}
          </SheetDescription>
        </SheetHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 py-8">
            {/* Seção: Dados Pessoais */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                Dados Pessoais
              </h3>
              
              <FormField<FormValues, 'full_name'>
                control={form.control}
                name="full_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome Completo</FormLabel>
                    <FormControl>
                      <Input placeholder="Ex: João da Silva" className="bg-background/50" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-4">
                <FormField<FormValues, 'phone'>
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Telefone</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="(00) 00000-0000" 
                          className="bg-background/50" 
                          {...field} 
                          onChange={(e) => {
                            let val = e.target.value.replace(/\D/g, '')
                            if (val.length > 0) {
                              if (val.length <= 10) {
                                val = val.replace(/^(\d{2})(\d{4})(\d{4}).*/, '($1) $2-$3')
                              } else {
                                val = val.replace(/^(\d{2})(\d{5})(\d{4}).*/, '($1) $2-$3')
                              }
                            }
                            field.onChange(val)
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField<FormValues, 'status'>
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status</FormLabel>
                      <Select 
                        onValueChange={field.onChange} 
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger className="bg-background/50">
                            <SelectValue placeholder="Selecione o status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="border-border/50 shadow-xl">
                          <SelectItem value="ativo">Ativo</SelectItem>
                          <SelectItem value="inativo">Inativo</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField<FormValues, 'photo_url'>
                control={form.control}
                name="photo_url"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>URL da Foto</FormLabel>
                    <FormControl>
                      <Input placeholder="https://exemplo.com/foto.jpg" className="bg-background/50" {...field} />
                    </FormControl>
                    <FormDescription>Link direto para a imagem do integrante.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Seção: Musical */}
            <div className="space-y-4 pt-4 border-t border-border/40">
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                <Music2 className="w-4 h-4" /> Musical
              </h3>

              <FormField<FormValues, 'main_instrument_id'>
                control={form.control}
                name="main_instrument_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Instrumento Principal</FormLabel>
                    <Select 
                      onValueChange={field.onChange} 
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="bg-background/50">
                          <SelectValue placeholder="Selecione o instrumento principal" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="border-border/50 shadow-xl max-h-[300px]">
                        {instruments.map((inst) => (
                          <SelectItem key={inst.id} value={inst.id}>
                            {inst.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="space-y-3">
                <FormLabel>Instrumentos Secundários</FormLabel>
                <div className="grid grid-cols-2 gap-4 p-4 rounded-xl border border-border/40 bg-muted/30">
                  {instruments
                    .filter(i => i.id !== mainInstrumentId)
                    .map((inst) => (
                      <FormField<FormValues, 'secondary_instrument_ids'>
                        key={inst.id}
                        control={form.control}
                        name="secondary_instrument_ids"
                        render={({ field }) => {
                          return (
                            <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                              <FormControl>
                                <Checkbox
                                  checked={field.value.includes(inst.id)}
                                  onCheckedChange={(checked) => {
                                    return checked
                                      ? field.onChange([...field.value, inst.id])
                                      : field.onChange(
                                          field.value.filter((val: string) => val !== inst.id)
                                        )
                                  }}
                                />
                              </FormControl>
                              <FormLabel className="text-sm font-normal cursor-pointer">
                                {inst.name}
                              </FormLabel>
                            </FormItem>
                          )
                        }}
                      />
                    ))}
                </div>
              </div>
            </div>

            {/* Seção: Extra */}
            <div className="space-y-4 pt-4 border-t border-border/40">
              <FormField<FormValues, 'is_assiduous'>
                control={form.control}
                name="is_assiduous"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center space-x-3 space-y-0 p-4 rounded-xl border border-border/40 bg-primary/5">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel className="font-semibold text-primary">Integrante Assíduo</FormLabel>
                      <FormDescription className="text-xs">
                        Marque se este integrante participa com frequência das atividades.
                      </FormDescription>
                    </div>
                  </FormItem>
                )}
              />

              <FormField<FormValues, 'notes'>
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Observações</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Informações adicionais, disponibilidade, etc." 
                        className="bg-background/50 resize-none h-24" 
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
                {member ? 'Salvar Alterações' : 'Cadastrar Integrante'}
              </Button>
            </SheetFooter>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  )
}
