'use client'

import * as React from 'react'
import { Plus, Users, Loader2, Music2, SearchX } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Member, Instrument, MemberStatus } from '@/types/members'
import { getMembers, getInstruments } from '@/app/(dashboard)/integrantes/actions'
import { MembersTable } from '@/components/members/members-table'
import { MemberFilters } from '@/components/members/member-filters'
import { MemberFormSheet } from '@/components/members/member-form-sheet'
import { Card, CardContent } from '@/components/ui/card'
import { useAuth } from '@/components/providers/auth-provider'
import { EmptyState } from '@/components/ui/empty-state'

export default function IntegrantesPage() {
  const { hasPermission } = useAuth()
  const canEdit = hasPermission('admin')
  
  const [members, setMembers] = React.useState<Member[]>([])
  const [instruments, setInstruments] = React.useState<Instrument[]>([])
  const [isLoading, setIsLoading] = React.useState(true)
  const [isFormOpen, setIsFormOpen] = React.useState(false)
  const [selectedMember, setSelectedMember] = React.useState<Member | undefined>(undefined)
  
  // States for filters
  const [filters, setFilters] = React.useState<{
    search?: string
    status?: MemberStatus
    instrumentId?: string
    isAssiduous?: boolean
  }>({})

  const fetchData = React.useCallback(async () => {
    try {
      setIsLoading(true)
      const [membersData, instrumentsData] = await Promise.all([
        getMembers(filters),
        getInstruments()
      ])
      setMembers(membersData)
      setInstruments(instrumentsData)
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setIsLoading(false)
    }
  }, [filters])

  React.useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleEdit = (member: Member) => {
    setSelectedMember(member)
    setIsFormOpen(true)
  }

  const handleCreate = () => {
    setSelectedMember(undefined)
    setIsFormOpen(true)
  }

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-1000 pb-10">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-primary">
            <Users className="w-5 h-5" />
            <span className="text-[10px] font-black uppercase tracking-[0.3em] opacity-80">Corpo Ministerial</span>
          </div>
          <h1 className="text-4xl font-black tracking-tighter text-white">
            Integrantes
          </h1>
          <p className="text-slate-400 font-medium max-w-xl">
            Gestão estratégica dos músicos, vocalistas e técnicos que compõem o serviço.
          </p>
        </div>
        
        {canEdit && (
          <Button 
            onClick={handleCreate}
            className="h-14 px-8 rounded-2xl shadow-2xl shadow-primary/20 hover:scale-[1.05] active:scale-95 transition-all text-sm font-black uppercase tracking-widest gap-3 bg-primary text-primary-foreground border-none"
          >
            <Plus className="w-5 h-5" />
            Novo Integrante
          </Button>
        )}
      </div>

      {/* Filters Card */}
      <Card className="border-white/5 bg-slate-900/40 backdrop-blur-xl shadow-2xl overflow-visible rounded-[2.5rem]">
        <CardContent className="p-8">
          <MemberFilters 
            instruments={instruments} 
            onFilterChange={(newFilters) => {
              setFilters(prev => ({
                ...prev,
                search: newFilters.search,
                status: newFilters.status === 'all' ? undefined : newFilters.status,
                instrumentId: newFilters.instrumentId === 'all' ? undefined : newFilters.instrumentId,
                isAssiduous: newFilters.isAssiduous === 'all' ? undefined : (newFilters.isAssiduous as boolean)
              }))
            }} 
          />
        </CardContent>
      </Card>

      {/* Table Section */}
      {isLoading ? (
        <div className="h-96 flex flex-col items-center justify-center gap-6 bg-slate-900/20 rounded-[2.5rem] border border-dashed border-white/5 animate-pulse">
            <div className="relative">
                <Loader2 className="w-12 h-12 text-primary animate-spin" />
                <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full" />
            </div>
          <p className="text-slate-500 font-black uppercase tracking-widest text-xs">Sincronizando equipe...</p>
        </div>
      ) : members.length > 0 ? (
        <div className="rounded-[2.5rem] overflow-hidden border border-white/5 bg-slate-900/40 backdrop-blur-xl shadow-2xl">
            <MembersTable 
                members={members} 
                onEdit={handleEdit} 
                onRefresh={fetchData}
                canEdit={canEdit} 
            />
        </div>
      ) : (
        <EmptyState 
            icon={SearchX}
            title="Nenhum integrante encontrado"
            description="Não há músicos cadastrados ou os filtros aplicados não retornaram resultados."
            actionLabel={canEdit ? "Adicionar Integrante" : undefined}
            onAction={canEdit ? handleCreate : undefined}
        />
      )}

      {/* Quick Stats Footer */}
      {!isLoading && members.length > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 px-10 py-6 rounded-[2rem] bg-white/[0.02] border border-white/5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 shadow-inner">
          <div className="flex items-center gap-10">
            <span className="flex items-center gap-2.5">
              <span className="text-primary text-sm">{members.length}</span> Integrantes
            </span>
            <span className="flex items-center gap-2.5">
              <span className="text-emerald-400 text-sm">{members.filter(m => m.status === 'ativo').length}</span> Ativos
            </span>
            <span className="flex items-center gap-2.5">
              <span className="text-indigo-400 text-sm">{members.filter(m => m.is_assiduous).length}</span> Assíduos
            </span>
          </div>
          <div className="flex items-center gap-2 text-slate-600">
            <Music2 className="w-4 h-4" />
            <span>Banco de Dados Magnotech</span>
          </div>
        </div>
      )}

      {/* Form Sheet */}
      <MemberFormSheet 
        open={isFormOpen} 
        onOpenChange={setIsFormOpen}
        member={selectedMember}
        instruments={instruments}
        onSuccess={fetchData}
      />
    </div>
  )
}
