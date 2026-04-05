'use client'

import * as React from 'react'
import { Search, Filter, X, Calendar as CalendarIcon } from 'lucide-react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { 
  Popover, 
  PopoverContent, 
  PopoverTrigger 
} from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { Badge } from '@/components/ui/badge'
import { EventType } from '@/types/events'
import { cn } from '@/lib/utils'

interface EventFiltersProps {
  onFilterChange: (filters: {
    search?: string
    type?: EventType | 'all'
    date?: Date | null
  }) => void
}

export function EventFilters({ onFilterChange }: EventFiltersProps) {
  const [search, setSearch] = React.useState('')
  const [type, setType] = React.useState<EventType | 'all'>('all')
  const [date, setDate] = React.useState<Date | null>(null)

  // Debounce search update
  React.useEffect(() => {
    const timer = setTimeout(() => {
      onFilterChange({ 
        search: search || undefined, 
        type: type === 'all' ? undefined : type, 
        date: date
      })
    }, 500)
    return () => clearTimeout(timer)
  }, [search, type, date])

  const hasActiveFilters = type !== 'all' || date !== null || search !== ''

  const clearFilters = () => {
    setSearch('')
    setType('all')
    setDate(null)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row gap-4 items-end md:items-center">
        <div className="relative flex-1 group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <Input 
            placeholder="Buscar evento por título..." 
            className="pl-10 h-12 bg-card/50 border-border/40 focus:border-primary/40 rounded-xl shadow-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex gap-2 w-full md:w-auto">
          <Select value={type} onValueChange={(val) => setType(val as EventType | 'all')}>
            <SelectTrigger className="h-12 min-w-[160px] bg-card/50 border-border/40 rounded-xl font-medium">
              <SelectValue placeholder="Tipo de Evento" />
            </SelectTrigger>
            <SelectContent className="border-border/50 shadow-xl rounded-xl">
              <SelectItem value="all">Todos os Tipos</SelectItem>
              <SelectItem value="culto">Cultos</SelectItem>
              <SelectItem value="ensaio">Ensaios</SelectItem>
              <SelectItem value="reunião">Reuniões</SelectItem>
              <SelectItem value="santa ceia">Santa Ceia</SelectItem>
              <SelectItem value="especial">Especial</SelectItem>
            </SelectContent>
          </Select>

          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="outline"
                className={cn(
                  "h-12 min-w-[200px] justify-start text-left font-medium bg-card/50 border-border/40 rounded-xl",
                  !date && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4 opacity-50" />
                {date ? format(date, "PPP", { locale: ptBR }) : <span>Filtrar por data</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 border-border/50 shadow-2xl" align="end">
              <Calendar
                mode="single"
                selected={date || undefined}
                onSelect={(d) => setDate(d || null)}
                initialFocus
                locale={ptBR}
              />
            </PopoverContent>
          </Popover>
        </div>

        {hasActiveFilters && (
          <Button 
            variant="ghost" 
            onClick={clearFilters}
            className="h-12 px-4 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all font-medium whitespace-nowrap"
          >
            <X className="w-4 h-4 mr-2" />
            Limpar Filtros
          </Button>
        )}
      </div>
      
      {hasActiveFilters && (
        <div className="flex items-center gap-2 animate-in fade-in slide-in-from-top-1 duration-300">
          <Filter className="w-3.5 h-3.5 text-primary opacity-50" />
          <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Filtros Ativos:</span>
          <div className="flex gap-2">
            {search && <Badge variant="secondary" className="text-[10px] bg-primary/5 text-primary border-primary/20 px-2 h-5">Busca: {search}</Badge>}
            {type !== 'all' && <Badge variant="secondary" className="text-[10px] bg-primary/5 text-primary border-primary/20 px-2 h-5">Tipo: {type}</Badge>}
            {date && <Badge variant="secondary" className="text-[10px] bg-primary/5 text-primary border-primary/20 px-2 h-5">Data: {format(date, 'dd/MM/yyyy')}</Badge>}
          </div>
        </div>
      )}
    </div>
  )
}
