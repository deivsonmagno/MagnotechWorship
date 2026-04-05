'use client'

import * as React from 'react'
import { 
  MoreHorizontal, 
  Pencil, 
  Trash2, 
  Phone, 
  Music,
  CheckCircle2,
  AlertCircle
} from 'lucide-react'
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Member } from '@/types/members'
import { deleteMember } from '@/app/(dashboard)/integrantes/actions'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

interface MembersTableProps {
  members: Member[]
  onEdit: (member: Member) => void
  onRefresh: () => void
  canEdit?: boolean
}

export function MembersTable({ members, onEdit, onRefresh, canEdit = false }: MembersTableProps) {
  const [isDeleting, setIsDeleting] = React.useState(false)
  const [memberToDelete, setMemberToDelete] = React.useState<Member | null>(null)
  const { toast } = useToast()

  async function handleDelete() {
    if (!memberToDelete) return

    try {
      setIsDeleting(true)
      await deleteMember(memberToDelete.id)
      toast({
        title: 'Integrante removido',
        description: `${memberToDelete.full_name} foi removido com sucesso.`,
      })
      onRefresh()
    } catch (error) {
      console.error(error)
      toast({
        title: 'Erro ao remover',
        description: 'Ocorreu um erro ao excluir o integrante.',
        variant: 'destructive',
      })
    } finally {
      setIsDeleting(false)
      setMemberToDelete(null)
    }
  }

  return (
    <>
      <div className="rounded-[2.5rem] border border-white/5 bg-slate-950/40 backdrop-blur-xl overflow-hidden shadow-2xl">
        <Table>
          <TableHeader className="bg-white/[0.02]">
            <TableRow className="border-white/5 hover:bg-transparent">
              <TableHead className="w-[320px] px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Integrante</TableHead>
              <TableHead className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Contato</TableHead>
              <TableHead className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Instrumento</TableHead>
              <TableHead className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Apoio</TableHead>
              <TableHead className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Excelência</TableHead>
              <TableHead className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Status</TableHead>
              {canEdit && <TableHead className="text-right px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Ações</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {members.length > 0 && members.map((member) => (
              <TableRow key={member.id} className="border-white/5 hover:bg-primary/[0.03] transition-all duration-300 group">
                <TableCell className="px-8 py-6">
                  <div className="flex items-center gap-4">
                    <Avatar className="h-12 w-12 border-2 border-white/5 shadow-2xl group-hover:border-primary/40 group-hover:scale-105 transition-all duration-500">
                      <AvatarImage src={member.photo_url || ''} alt={member.full_name} className="object-cover" />
                      <AvatarFallback className="bg-slate-900 text-primary text-xs font-black uppercase">
                        {member.full_name.substring(0, 2)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col">
                      <span className="font-black text-white tracking-tight group-hover:text-primary transition-colors">{member.full_name}</span>
                      <span className="text-[9px] text-slate-500 uppercase font-black tracking-widest mt-1 opacity-60 italic">ID: {member.id.substring(0, 8)}</span>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="px-8 py-6">
                  {member.phone ? (
                    <div className="flex items-center gap-2.5 text-xs text-slate-400 font-bold">
                      <div className="p-1.5 rounded-lg bg-white/5 text-slate-500">
                        <Phone className="w-3.5 h-3.5" />
                      </div>
                      {member.phone}
                    </div>
                  ) : (
                    <span className="text-[10px] text-slate-600 font-black uppercase tracking-widest opacity-20">-</span>
                  )}
                </TableCell>
                <TableCell className="px-8 py-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-primary/10 text-primary border border-primary/10 shadow-inner group-hover:rotate-6 transition-transform">
                      <Music className="w-4 h-4" />
                    </div>
                    <span className="text-sm font-black text-white uppercase tracking-tighter">{member.main_instrument?.name}</span>
                  </div>
                </TableCell>
                <TableCell className="px-8 py-6">
                  <div className="flex flex-wrap gap-2 max-w-[200px]">
                    {member.secondary_instruments && member.secondary_instruments.length > 0 ? (
                      member.secondary_instruments.map((inst) => (
                        <Badge key={inst.id} variant="outline" className="text-[8px] bg-white/[0.02] border-white/5 font-black uppercase tracking-widest text-slate-500 px-2 py-0.5 hover:bg-primary/10 hover:text-primary transition-colors">
                          {inst.name}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-[10px] text-slate-700 font-black uppercase tracking-[0.2em] opacity-40">--</span>
                    )}
                  </div>
                </TableCell>
                <TableCell className="px-8 py-6">
                  {member.is_assiduous ? (
                    <div className="flex items-center gap-2 text-emerald-400">
                        <CheckCircle2 className="w-4 h-4 shadow-[0_0_10px_rgba(16,185,129,0.3)] animate-in zoom-in duration-500" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Comprometido</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-amber-500/60">
                        <AlertCircle className="w-4 h-4" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Intermitente</span>
                    </div>
                  )}
                </TableCell>
                <TableCell className="px-8 py-6">
                  <Badge className={cn(
                      "font-black text-[9px] uppercase tracking-[0.2em] px-3 py-1 rounded-full",
                      member.status === 'ativo' 
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-inner' 
                        : 'bg-slate-800 text-slate-500 border-white/5'
                  )}>
                    {member.status === 'ativo' ? 'Ativo' : 'Inativo'}
                  </Badge>
                </TableCell>
                {canEdit && (
                  <TableCell className="text-right px-8 py-6">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-10 w-10 p-0 hover:bg-white/5 rounded-xl text-slate-500 hover:text-white transition-all">
                          <MoreHorizontal className="h-5 w-5" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-56 mt-2 p-3 border-white/5 shadow-2xl rounded-2xl bg-slate-900/95 backdrop-blur-xl animate-in fade-in zoom-in-95 duration-300">
                        <DropdownMenuLabel className="px-3 py-3 text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 border-b border-white/5 mb-2">Comandos</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => onEdit(member)} className="rounded-xl h-12 cursor-pointer focus:bg-primary/10 focus:text-primary transition-all font-black text-[10px] uppercase tracking-widest">
                          <Pencil className="mr-3 h-4 w-4" />
                          <span>Editar Cadastro</span>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="bg-white/5 mx-2" />
                        <DropdownMenuItem 
                          onClick={() => setMemberToDelete(member)} 
                          className="rounded-xl h-12 cursor-pointer text-rose-500 focus:bg-rose-500/10 focus:text-rose-500 transition-all font-black text-[10px] uppercase tracking-widest"
                        >
                          <Trash2 className="mr-3 h-4 w-4" />
                          <span>Remover Membro</span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <AlertDialog open={!!memberToDelete} onOpenChange={() => setMemberToDelete(null)}>
        <AlertDialogContent className="bg-slate-900 border-white/5 rounded-[2.5rem] p-10 shadow-2xl animate-in zoom-in-95 duration-500">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-2xl font-black text-white tracking-tight">Deseja remover este integrante?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400 font-medium leading-relaxed">
              Esta ação é definitiva. O registro ministerial de <span className="font-black text-white italic text-lg decoration-primary/30 underline underline-offset-4">{memberToDelete?.full_name}</span> será permanentemente desconectado do ecossistema.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-6 mt-10">
            <AlertDialogCancel className="h-14 rounded-2xl px-8 border-white/10 bg-white/5 text-white font-black uppercase tracking-widest text-[11px] hover:bg-white/10 transition-all">Manter Registro</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDelete}
              disabled={isDeleting}
              className="h-14 rounded-2xl px-10 bg-rose-500 hover:bg-rose-600 text-white font-black uppercase tracking-widest text-[11px] shadow-xl shadow-rose-500/20 active:scale-95 transition-all border-none"
            >
              Confirmar Remoção
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
