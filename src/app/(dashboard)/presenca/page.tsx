'use client'

import * as React from 'react'
import { 
  ClipboardCheck, 
  Search, 
  Filter, 
  ChevronLeft, 
  ChevronRight,
  CalendarDays,
  Circle,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react'
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  addMonths, 
  subMonths 
} from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { AttendanceList } from '@/components/attendance/attendance-list'
import { AttendanceFormSheet } from '@/components/attendance/attendance-form-sheet'
import { getAttendanceEvents } from '@/app/(dashboard)/presenca/actions'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { useAuth } from '@/components/providers/auth-provider'

export default function PresencaPage() {
  const { hasPermission } = useAuth()
  const canEdit = hasPermission('leader')

  const [date, setDate] = React.useState(new Date())
  const [events, setEvents] = React.useState<any[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [searchTerm, setSearchTerm] = React.useState('')
  const [isSheetOpen, setIsSheetOpen] = React.useState(false)
  const [selectedEvent, setSelectedEvent] = React.useState<any>(null)
  
  // Filtros
  const [filterType, setFilterType] = React.useState('all')
  const [filterStatus, setFilterStatus] = React.useState('all')

  const loadData = React.useCallback(async () => {
    setIsLoading(true)
    try {
      const start = format(startOfMonth(date), 'yyyy-MM-dd')
      const end = format(endOfMonth(date), 'yyyy-MM-dd')
      
      const data = await getAttendanceEvents({
        startDate: start,
        endDate: end,
        type: filterType !== 'all' ? filterType : undefined,
        status: filterStatus !== 'all' ? (filterStatus as any) : undefined
      })
      
      setEvents(data)
    } catch (error) {
      console.error('Erro ao carregar presenças:', error)
    } finally {
      setIsLoading(false)
    }
  }, [date, filterType, filterStatus])

  React.useEffect(() => {
    loadData()
  }, [loadData])

  const nextMonth = () => setDate(addMonths(date, 1))
  const prevMonth = () => setDate(subMonths(date, 1))

  // Filtro local no search term (título do evento)
  const filteredEvents = events.filter(event => 
    event.title.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="space-y-8 pb-10">
      {/* Cabeçalho */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 mb-1">
            <div className="p-2 rounded-lg bg-primary text-primary-foreground shadow-lg shadow-primary/20">
              <ClipboardCheck className="w-6 h-6" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              Controle de Presença
            </h1>
          </div>
          <p className="text-muted-foreground text-sm flex items-center gap-2">
            Registre e acompanhe a frequência da equipe nos eventos.
            {events.some(e => e.type === 'santa ceia' && (!e.attendance_lists?.[0] || e.attendance_lists[0].status === 'aberta')) && (
              <Badge variant="secondary" className="bg-amber-500/10 text-amber-500 animate-pulse border-amber-500/20 px-2 h-5 text-[10px] uppercase font-bold">
                ⚠️ Santa Ceia Pendente
              </Badge>
            )}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Badge variant="outline" className="h-10 px-4 rounded-xl border-border/40 bg-muted/20 text-muted-foreground font-medium hidden md:flex">
            Mes de {format(date, 'MMMM', { locale: ptBR })}
          </Badge>
        </div>
      </div>

      {/* Grid de Controles */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        {/* Navegação de Data */}
        <div className="flex items-center justify-between col-span-1 bg-card/40 backdrop-blur-sm p-2 rounded-2xl border border-border/40 shadow-sm">
          <Button variant="ghost" size="icon" onClick={prevMonth} className="h-10 w-10 hover:bg-muted/50 rounded-xl">
            <ChevronLeft className="w-5 h-5 text-muted-foreground" />
          </Button>
          <div className="text-center min-w-[140px]">
            <p className="text-xs font-bold uppercase tracking-widest text-primary/60 mb-0.5">Calendário</p>
            <p className="text-sm font-bold text-foreground capitalize">
              {format(date, 'MMMM yyyy', { locale: ptBR })}
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={nextMonth} className="h-10 w-10 hover:bg-muted/50 rounded-xl">
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </Button>
        </div>

        {/* Filtros e Busca */}
        <div className="xl:col-span-3 flex flex-col md:flex-row items-center gap-4 bg-muted/20 p-2 rounded-2xl border border-border/20">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground opacity-50" />
            <Input 
              placeholder="Buscar por título do evento..." 
              className="bg-background/50 h-10 border-transparent focus-visible:ring-primary/20 pl-10 rounded-xl w-full"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            <div className="flex items-center gap-2 bg-background/40 p-1 rounded-xl border border-border/40 shrink-0">
              <Select value={filterType} onValueChange={(val) => setFilterType(val || 'all')}>
                <SelectTrigger className="w-[140px] h-9 border-none bg-transparent shadow-none focus:ring-0">
                  <span className="flex items-center gap-2 text-xs font-medium">
                    <Filter className="w-3.5 h-3.5 text-primary/60" />
                    <SelectValue placeholder="Tipo" />
                  </span>
                </SelectTrigger>
                <SelectContent className="border-border/50">
                  <SelectItem value="all">Todos os Tipos</SelectItem>
                  <SelectItem value="culto">Culto</SelectItem>
                  <SelectItem value="ensaio">Ensaio</SelectItem>
                  <SelectItem value="reunião">Reunião</SelectItem>
                  <SelectItem value="santa ceia">Santa Ceia</SelectItem>
                  <SelectItem value="especial">Especial</SelectItem>
                </SelectContent>
              </Select>

              <div className="w-px h-4 bg-border/50 mx-1" />

              <Select value={filterStatus} onValueChange={(val) => setFilterStatus(val || 'all')}>
                <SelectTrigger className="w-[140px] h-9 border-none bg-transparent shadow-none focus:ring-0">
                  <span className="flex items-center gap-2 text-xs font-medium">
                    <Circle className="w-3.5 h-3.5 text-primary/60" />
                    <SelectValue placeholder="Status" />
                  </span>
                </SelectTrigger>
                <SelectContent className="border-border/50">
                  <SelectItem value="all">Todos os Status</SelectItem>
                  <SelectItem value="pendente">Pendente</SelectItem>
                  <SelectItem value="aberta">Em Aberto</SelectItem>
                  <SelectItem value="concluída">Concluída</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <Button 
               variant="outline" 
               className="h-10 px-4 rounded-xl border-border/40 bg-card/60 text-xs font-bold uppercase tracking-widest text-muted-foreground hover:bg-primary/5 hover:text-primary transition-all duration-500"
               onClick={() => {
                 setSearchTerm('');
                 setFilterType('all');
                 setFilterStatus('all');
               }}
            >
              Resetar
            </Button>
          </div>
        </div>
      </div>

      {/* Lista de Presença */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-32 gap-6 animate-in fade-in duration-500">
          <div className="relative">
            <div className="w-20 h-20 rounded-full border-[3px] border-primary/10 border-t-primary animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
              <ClipboardCheck className="w-6 h-6 text-primary/40" />
            </div>
          </div>
          <div className="text-center space-y-1">
            <h3 className="text-lg font-bold text-foreground">Sincronizando Chamada</h3>
            <p className="text-[10px] text-muted-foreground uppercase tracking-[0.2em] font-bold">Aguarde um momento</p>
          </div>
        </div>
      ) : (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
          <AttendanceList 
            events={filteredEvents}
            onRefresh={loadData}
            canEdit={canEdit}
            onOpenSheet={(event: any) => {
              setSelectedEvent(event)
              setIsSheetOpen(true)
            }}
          />
        </div>
      )}

      <AttendanceFormSheet
        open={isSheetOpen}
        onOpenChange={setIsSheetOpen}
        event={selectedEvent}
        onSuccess={loadData}
        canEdit={canEdit}
      />
    </div>
  )
}
