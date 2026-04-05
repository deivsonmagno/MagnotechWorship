'use client'

import * as React from 'react'
import { 
  CalendarDays, 
  Search, 
  Filter, 
  ChevronLeft, 
  ChevronRight,
  Printer,
  FileDown,
  Users,
  Music,
  CalendarCheck,
  SearchX,
  Sparkles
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
import { ScaleList } from '@/components/scales/scale-list'
import { getEventsWithScales } from '@/app/(dashboard)/escalas/actions'
import { getMembers, getInstruments } from '@/app/(dashboard)/integrantes/actions'
import { Member, Instrument } from '@/types/members'
import { Badge } from '@/components/ui/badge'
import { useAuth } from '@/components/providers/auth-provider'
import { EmptyState } from '@/components/ui/empty-state'
import { Card, CardContent } from '@/components/ui/card'

export default function EscalasPage() {
  const { hasPermission } = useAuth()
  const canEdit = hasPermission('leader')

  const [date, setDate] = React.useState(new Date())
  const [events, setEvents] = React.useState<any[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [searchTerm, setSearchTerm] = React.useState('')
  const [members, setMembers] = React.useState<Member[]>([])
  const [instruments, setInstruments] = React.useState<Instrument[]>([])
  
  // Filtros
  const [filterMember, setFilterMember] = React.useState('all')
  const [filterInstrument, setFilterInstrument] = React.useState('all')

  const loadData = React.useCallback(async () => {
    setIsLoading(true)
    try {
      const start = format(startOfMonth(date), 'yyyy-MM-dd')
      const end = format(endOfMonth(date), 'yyyy-MM-dd')
      
      const [eventsData, membersData, instrumentsData] = await Promise.all([
        getEventsWithScales({
          startDate: start,
          endDate: end,
          memberId: filterMember !== 'all' ? filterMember : undefined
        }),
        getMembers({ status: 'ativo' }),
        getInstruments()
      ])
      
      setEvents(eventsData)
      setMembers(membersData)
      setInstruments(instrumentsData)
    } catch (error) {
      console.error('Erro ao carregar escalas:', error)
    } finally {
      setIsLoading(false)
    }
  }, [date, filterMember])

  React.useEffect(() => {
    loadData()
  }, [loadData])

  const nextMonth = () => setDate(addMonths(date, 1))
  const prevMonth = () => setDate(subMonths(date, 1))

  const filteredEvents = events.filter(event => 
    event.title.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="space-y-10 animate-in fade-in duration-1000 pb-10">
      {/* Cabeçalho Premium */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-primary">
            <CalendarCheck className="w-5 h-5" />
            <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-80">Ordem e Serviço</span>
          </div>
          <h1 className="text-4xl font-black tracking-tighter text-white">
            Escalas de Louvor
          </h1>
          <div className="flex items-center gap-3">
            <p className="text-slate-400 font-medium">Equipe ministerial escalada para celebrações e ensaios.</p>
            <Badge className="bg-primary/10 text-primary border-primary/20 font-black text-[9px] px-2 py-0.5 tracking-tighter shadow-sm">
                SISTEMA PREMIUM
            </Badge>
          </div>
        </div>

        <div className="flex items-center gap-4 bg-white/5 p-2 rounded-2xl border border-white/5 backdrop-blur-md">
          <Button variant="ghost" className="h-10 px-6 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 font-black uppercase tracking-widest text-[10px]">
            <Printer className="w-4 h-4 mr-2" />
            Imprimir
          </Button>
          <Button variant="ghost" className="h-10 px-6 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 font-black uppercase tracking-widest text-[10px]">
            <FileDown className="w-4 h-4 mr-2" />
            Exportar
          </Button>
        </div>
      </div>

      {/* Grid de Controles de Navegação */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Navegação de Mês */}
        <div className="lg:col-span-3 flex items-center justify-between bg-slate-900 border border-white/5 p-3 rounded-[2rem] shadow-2xl relative group">
          <div className="absolute inset-0 bg-primary/5 rounded-[2rem] blur-xl opacity-0 group-hover:opacity-100 transition-all duration-700" />
          <Button variant="ghost" size="icon" onClick={prevMonth} className="h-12 w-12 hover:bg-white/5 rounded-2xl text-slate-400 hover:text-white transition-all relative z-10">
            <ChevronLeft className="w-6 h-6" />
          </Button>
          <div className="text-center min-w-[140px] relative z-10">
            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-primary/60 mb-0.5">Referência</p>
            <p className="text-sm font-black text-white capitalize tracking-tight">
              {format(date, 'MMMM yyyy', { locale: ptBR })}
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={nextMonth} className="h-12 w-12 hover:bg-white/5 rounded-2xl text-slate-400 hover:text-white transition-all relative z-10">
            <ChevronRight className="w-6 h-6" />
          </Button>
        </div>

        {/* Filtros e Busca */}
        <div className="lg:col-span-9 flex flex-col md:flex-row items-center gap-6 bg-white/[0.02] p-3 rounded-[2rem] border border-white/5">
          <div className="relative flex-1 w-full px-2">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 opacity-60" />
            <Input 
              placeholder="Localizar celebração na agenda..." 
              className="bg-transparent h-12 border-none focus-visible:ring-0 pl-12 rounded-[1.5rem] w-full text-white font-medium"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto p-1 pr-3 bg-slate-900/50 rounded-2xl border border-white/5">
            <Select value={filterMember} onValueChange={(val) => setFilterMember(val || 'all')}>
              <SelectTrigger className="w-[180px] h-10 border-none bg-transparent shadow-none focus:ring-0 text-slate-400 font-black uppercase tracking-tighter text-[10px]">
                <span className="flex items-center gap-2">
                  <Users className="w-3.5 h-3.5 text-primary" />
                  <SelectValue placeholder="Membro" />
                </span>
              </SelectTrigger>
              <SelectContent className="border-white/5 bg-slate-900 text-white rounded-xl">
                <SelectItem value="all">TODOS INTEGRANTES</SelectItem>
                {members.map(m => (
                  <SelectItem key={m.id} value={m.id}>{m.full_name.toUpperCase()}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <div className="w-px h-6 bg-white/5 mx-1" />

            <Select value={filterInstrument} onValueChange={(val) => setFilterInstrument(val || 'all')}>
              <SelectTrigger className="w-[180px] h-10 border-none bg-transparent shadow-none focus:ring-0 text-slate-400 font-black uppercase tracking-tighter text-[10px]">
                <span className="flex items-center gap-2">
                  <Music className="w-3.5 h-3.5 text-primary" />
                  <SelectValue placeholder="Função" />
                </span>
              </SelectTrigger>
              <SelectContent className="border-white/5 bg-slate-900 text-white rounded-xl">
                <SelectItem value="all">TODAS FUNÇÕES</SelectItem>
                {instruments.map(i => (
                  <SelectItem key={i.id} value={i.id}>{i.name.toUpperCase()}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Lista de Escalas com Empty State Integrado */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center p-32 bg-slate-900/10 rounded-[3rem] border border-dashed border-white/5 animate-pulse">
            <div className="relative">
                <div className="w-20 h-20 rounded-full border-4 border-primary/10 border-t-primary animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                    <CalendarCheck className="w-8 h-8 text-primary shadow-2xl" />
                </div>
            </div>
          <div className="text-center mt-8 space-y-2">
            <h3 className="text-sm font-black text-white uppercase tracking-[0.3em]">Mapeando Ministrações</h3>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-black italic">Organizando o corpo espiritual...</p>
          </div>
        </div>
      ) : filteredEvents.length > 0 ? (
        <div className="animate-in fade-in slide-in-from-bottom-8 duration-1000">
          <ScaleList 
            events={filteredEvents}
            onRefresh={loadData}
            canEdit={canEdit}
          />
        </div>
      ) : (
        <EmptyState 
            icon={SearchX}
            title="Escalas Indisponíveis"
            description={searchTerm ? "Nenhuma celebração corresponde aos filtros aplicados." : "Não há celebrações agendadas para este mês no calendário ministerial."}
            actionLabel={canEdit && !searchTerm ? "Programar Celebração" : undefined}
            onAction={() => {}}
        />
      )}

      {/* Footer / Info Section */}
      {!isLoading && filteredEvents.length > 0 && (
         <div className="flex items-center justify-center p-8 bg-gradient-to-t from-white/[0.01] to-transparent rounded-[3rem] border-x border-white/5">
            <div className="flex items-center gap-4 text-slate-600 italic font-medium opacity-60">
                <Sparkles className="w-4 h-4 text-primary opacity-40 shadow-2xl" />
                <span className="text-xs font-black uppercase tracking-widest leading-none">O serviço ganha brilho na comunhão.</span>
            </div>
        </div>
      )}
    </div>
  )
}
