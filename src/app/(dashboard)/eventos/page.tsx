'use client'

import * as React from 'react'
import { Plus, CalendarDays, Loader2, Calendar as CalendarIcon, SearchX, Sparkles } from 'lucide-react'
import { format } from 'date-fns'
import { Button } from '@/components/ui/button'
import { BandEvent, EventType } from '@/types/events'
import { getEvents } from '@/app/(dashboard)/eventos/actions'
import { EventsTable } from '@/components/events/events-table'
import { EventFilters } from '@/components/events/event-filters'
import { EventFormSheet } from '@/components/events/event-form-sheet'
import { Card, CardContent } from '@/components/ui/card'
import { useAuth } from '@/components/providers/auth-provider'
import { EmptyState } from '@/components/ui/empty-state'

export default function EventosPage() {
  const { hasPermission } = useAuth()
  const canEdit = hasPermission('admin')

  const [events, setEvents] = React.useState<BandEvent[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [isFormOpen, setIsFormOpen] = React.useState(false)
  const [selectedEvent, setSelectedEvent] = React.useState<BandEvent | undefined>(undefined)
  
  // States for filters
  const [filters, setFilters] = React.useState<{
    search?: string
    type?: EventType
    date?: Date | null
  }>({})

  const fetchData = React.useCallback(async () => {
    try {
      setIsLoading(true)
      
      const eventsData = await getEvents({
        search: filters.search,
        type: filters.type,
        startDate: filters.date ? format(filters.date, 'yyyy-MM-dd') : undefined,
        endDate: filters.date ? format(filters.date, 'yyyy-MM-dd') : undefined,
      })
      
      setEvents(eventsData)
    } catch (error) {
      console.error('Error fetching events:', error)
    } finally {
      setIsLoading(false)
    }
  }, [filters])

  React.useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleEdit = (event: BandEvent) => {
    setSelectedEvent(event)
    setIsFormOpen(true)
  }

  const handleCreate = () => {
    setSelectedEvent(undefined)
    setIsFormOpen(true)
  }

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-1000 pb-10">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-primary">
            <CalendarDays className="w-5 h-5" />
            <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-80">Planejamento Estratégico</span>
          </div>
          <h1 className="text-4xl font-black tracking-tighter text-white">
            Agenda Ministerial
          </h1>
          <p className="text-slate-400 font-medium max-w-xl">
            Organização completa de celebrações, ensaios e convocações da equipe.
          </p>
        </div>

        {canEdit && (
          <Button 
            onClick={handleCreate}
            className="h-14 px-8 rounded-2xl shadow-2xl shadow-primary/20 hover:scale-[1.05] active:scale-95 transition-all text-sm font-black uppercase tracking-widest gap-3 bg-primary text-primary-foreground border-none"
          >
            <Plus className="w-5 h-5" />
            Novo Evento
          </Button>
        )}
      </div>

      {/* Info Card - Contextual */}
      {!isLoading && events.length > 0 && (
        <Card className="border-primary/20 bg-primary/5 backdrop-blur-xl shadow-xl rounded-[2rem] overflow-hidden group">
          <CardContent className="p-6 flex items-center gap-6 relative">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:rotate-12 transition-transform duration-700">
                <Sparkles className="w-12 h-12 text-primary" />
            </div>
            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
              <CalendarIcon className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-primary font-black uppercase tracking-widest">Excelência na Agenda</p>
              <p className="text-xs text-primary/70 font-medium mt-1 leading-relaxed italic">
                Sua agenda é a base das escalas. Registre eventos com antecedência para garantir a melhor preparação da equipe.
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters Card */}
      <Card className="border-white/5 bg-slate-900/40 backdrop-blur-xl shadow-2xl overflow-visible rounded-[2.5rem]">
        <CardContent className="p-8">
          <EventFilters 
            onFilterChange={(newFilters) => {
              setFilters({
                search: newFilters.search,
                type: newFilters.type === 'all' ? undefined : newFilters.type,
                date: newFilters.date
              })
            }} 
          />
        </CardContent>
      </Card>

      {/* Table/List Section */}
      {isLoading ? (
        <div className="h-96 flex flex-col items-center justify-center gap-6 bg-slate-900/20 rounded-[2.5rem] border border-dashed border-white/5 animate-pulse">
            <div className="relative">
                <Loader2 className="w-12 h-12 text-primary animate-spin" />
                <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full" />
            </div>
          <p className="text-slate-500 font-black uppercase tracking-widest text-xs">Sincronizando agenda...</p>
        </div>
      ) : events.length > 0 ? (
        <div className="rounded-[2.5rem] overflow-hidden border border-white/5 bg-slate-900/40 backdrop-blur-xl shadow-2xl">
            <EventsTable 
                events={events} 
                onEdit={handleEdit} 
                onRefresh={fetchData}
                canEdit={canEdit} 
            />
        </div>
      ) : (
        <EmptyState 
            icon={SearchX}
            title="Agenda Vazia"
            description="Nenhum evento programado para este período. O planejamento é o primeiro passo para o louvor."
            actionLabel={canEdit ? "Novo Evento" : undefined}
            onAction={canEdit ? handleCreate : undefined}
        />
      )}

      {/* Quick Stats Footer */}
      {!isLoading && events.length > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 px-10 py-6 rounded-[2rem] bg-white/[0.02] border border-white/5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 shadow-inner">
          <div className="flex items-center gap-10">
            <span className="flex items-center gap-2.5">
              <span className="text-primary text-sm">{events.length}</span> Programados
            </span>
            <span className="flex items-center gap-2.5">
              <span className="text-blue-400 text-sm">{events.filter(e => e.type === 'culto').length}</span> Cultos
            </span>
            <span className="flex items-center gap-2.5">
              <span className="text-amber-400 text-sm">{events.filter(e => e.type === 'ensaio').length}</span> Ensaios
            </span>
          </div>
          <div className="flex items-center gap-2 text-slate-600">
            <CalendarIcon className="w-4 h-4" />
            <span>Calendário Ministerial Magnotech</span>
          </div>
        </div>
      )}

      {/* Form Sheet */}
      <EventFormSheet 
        open={isFormOpen} 
        onOpenChange={setIsFormOpen}
        event={selectedEvent}
        onSuccess={fetchData}
      />
    </div>
  )
}
