'use client'

import * as React from 'react'
import { Search, Filter, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Instrument, MemberStatus } from '@/types/members'
import { Badge } from '@/components/ui/badge'

interface MemberFiltersProps {
  instruments: Instrument[]
  onFilterChange: (filters: {
    search?: string
    status?: MemberStatus | 'all'
    instrumentId?: string | 'all'
    isAssiduous?: boolean | 'all'
  }) => void
}

export function MemberFilters({ instruments, onFilterChange }: MemberFiltersProps) {
  const [search, setSearch] = React.useState('')
  const [status, setStatus] = React.useState<MemberStatus | 'all'>('all')
  const [instrumentId, setInstrumentId] = React.useState<string | 'all'>('all')
  const [isAssiduous, setIsAssiduous] = React.useState<boolean | 'all'>('all')

  // Debounce search update
  React.useEffect(() => {
    const timer = setTimeout(() => {
      onFilterChange({ 
        search: search || undefined, 
        status: status === 'all' ? undefined : status, 
        instrumentId: instrumentId === 'all' ? undefined : instrumentId,
        isAssiduous: isAssiduous === 'all' ? undefined : (isAssiduous === true)
      })
    }, 500)
    return () => clearTimeout(timer)
  }, [search, status, instrumentId, isAssiduous, onFilterChange])

  const hasActiveFilters = status !== 'all' || instrumentId !== 'all' || isAssiduous !== 'all' || search !== ''

  const clearFilters = () => {
    setSearch('')
    setStatus('all')
    setInstrumentId('all')
    setIsAssiduous('all')
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row gap-4 items-end md:items-center">
        <div className="relative flex-1 group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <Input 
            placeholder="Buscar integrante por nome..." 
            className="pl-10 h-12 bg-card/50 border-border/40 focus:border-primary/40 rounded-xl shadow-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value ?? '')}
          />
        </div>

        <div className="flex gap-2 w-full md:w-auto">
          <Select 
            value={status} 
            onValueChange={(val: string | null) => setStatus((val as MemberStatus | 'all') || 'all')}
          >
            <SelectTrigger className="h-12 min-w-[140px] bg-card/50 border-border/40 rounded-xl font-medium">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent className="border-border/50 shadow-xl rounded-xl">
              <SelectItem value="all">Todos os Status</SelectItem>
              <SelectItem value="ativo">Ativos</SelectItem>
              <SelectItem value="inativo">Inativos</SelectItem>
            </SelectContent>
          </Select>

          <Select 
            value={instrumentId} 
            onValueChange={(val: string | null) => setInstrumentId(val || 'all')}
          >
            <SelectTrigger className="h-12 min-w-[180px] bg-card/50 border-border/40 rounded-xl font-medium">
              <SelectValue placeholder="Instrumento" />
            </SelectTrigger>
            <SelectContent className="border-border/50 shadow-xl rounded-xl max-h-[300px]">
              <SelectItem value="all">Todos os Instrumentos</SelectItem>
              {instruments.map(inst => (
                <SelectItem key={inst.id} value={inst.id}>{inst.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select 
            value={isAssiduous === 'all' ? 'all' : isAssiduous.toString()} 
            onValueChange={(val: string | null) => setIsAssiduous(val === 'all' || val === null ? 'all' : val === 'true')}
          >
            <SelectTrigger className="h-12 min-w-[140px] bg-card/50 border-border/40 rounded-xl font-medium text-left">
              <SelectValue placeholder="Assiduidade" />
            </SelectTrigger>
            <SelectContent className="border-border/50 shadow-xl rounded-xl">
              <SelectItem value="all">Assiduidade</SelectItem>
              <SelectItem value="true">Assíduos</SelectItem>
              <SelectItem value="false">Irregulares</SelectItem>
            </SelectContent>
          </Select>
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
            {status !== 'all' && <Badge variant="secondary" className="text-[10px] bg-primary/5 text-primary border-primary/20 px-2 h-5">Status: {status}</Badge>}
            {instrumentId !== 'all' && <Badge variant="secondary" className="text-[10px] bg-primary/5 text-primary border-primary/20 px-2 h-5">Inst: {instruments.find(i => i.id === instrumentId)?.name || ''}</Badge>}
            {isAssiduous !== 'all' && <Badge variant="secondary" className="text-[10px] bg-primary/5 text-primary border-primary/20 px-2 h-5">{isAssiduous ? 'Apenas assíduos' : 'Apenas irregulares'}</Badge>}
          </div>
        </div>
      )}
    </div>
  )
}
