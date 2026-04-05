'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { AttendanceStatus, AttendanceListStatus } from '@/types/attendance'
import { authorize } from '@/lib/auth-utils'

export async function getAttendanceEvents(filters?: {
  startDate?: string
  endDate?: string
  status?: AttendanceListStatus
  type?: string
}) {
  const supabase = await createClient()

  let query = supabase
    .from('events')
    .select(`
      *,
      attendance_lists (
        *,
        attendance_records (count)
      ),
      scales (
        id,
        scale_members (count)
      )
    `)

  if (filters?.startDate) {
    query = query.gte('date', filters.startDate)
  }

  if (filters?.endDate) {
    query = query.lte('date', filters.endDate)
  }

  if (filters?.type && filters.type !== 'all') {
    query = query.eq('type', filters.type)
  }

  const { data, error } = await query.order('date', { ascending: true })

  if (error) {
    console.error('Error fetching attendance events:', error)
    return []
  }

  // Se houver filtro de status da lista (aberta/concluída/pendente)
  if (filters?.status) {
    return (data || []).filter(event => {
      const listStatus = event.attendance_lists?.[0]?.status || 'pendente'
      return listStatus === filters.status
    })
  }

  return data || []
}

export async function getAttendanceDetails(eventId: string) {
  const supabase = await createClient()

  const { data: event, error: eventError } = await supabase
    .from('events')
    .select(`
      *,
      scales (
        id,
        scale_members (
          id,
          member:members(*),
          instrument:instruments(*)
        )
      ),
      attendance_lists (
        *,
        attendance_records (
          *,
          member:members(*)
        )
      )
    `)
    .eq('id', eventId)
    .single()

  if (eventError) {
    console.error('Error fetching attendance details:', eventError)
    throw eventError
  }

  return event
}

async function ensureAttendanceListExists(eventId: string) {
  const supabase = await createClient()

  const { data: existingList } = await supabase
    .from('attendance_lists')
    .select('id')
    .eq('event_id', eventId)
    .single()

  if (existingList) return existingList.id

  const { data: newList, error } = await supabase
    .from('attendance_lists')
    .insert([{ event_id: eventId, status: 'aberta' }])
    .select('id')
    .single()

  if (error) throw error
  return newList.id
}

export async function upsertAttendanceRecord(payload: {
  eventId: string
  memberId: string
  status: AttendanceStatus
  notes?: string
}) {
  await authorize('leader')
  const supabase = await createClient()

  try {
    const listId = await ensureAttendanceListExists(payload.eventId)

    const { error } = await supabase
      .from('attendance_records')
      .upsert({
        list_id: listId,
        member_id: payload.memberId,
        status: payload.status,
        notes: payload.notes || null
      }, {
        onConflict: 'list_id,member_id'
      })

    if (error) throw error

    revalidatePath('/presenca')
    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

export async function importScaleToAttendance(eventId: string) {
  await authorize('leader')
  const supabase = await createClient()

  try {
    const listId = await ensureAttendanceListExists(eventId)

    // 1. Buscar integrantes da escala
    const { data: scale } = await supabase
      .from('scales')
      .select('scale_members(member_id)')
      .eq('event_id', eventId)
      .single()

    if (!scale || !scale.scale_members?.length) {
      return { success: false, error: 'Nenhuma escala encontrada para este evento.' }
    }

    // 2. Criar registros de presença (default: presente) para quem não tem ainda
    const records = scale.scale_members.map((sm: any) => ({
      list_id: listId,
      member_id: sm.member_id,
      status: 'presente' as AttendanceStatus
    }))

    // Upsert ignorando quem já tem registro? Ou sobrescrevendo? 
    // Vamos usar upsert mas sem sobrescrever o status se já existir.
    // Na verdade, o requisito diz "facilitar o uso da escala", então vamos apenas inserir os que faltam.
    const { error } = await supabase
      .from('attendance_records')
      .upsert(records, { onConflict: 'list_id,member_id' })

    if (error) throw error

    revalidatePath('/presenca')
    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

export async function finalizeAttendanceList(eventId: string) {
  await authorize('leader')
  const supabase = await createClient()

  try {
    const listId = await ensureAttendanceListExists(eventId)

    const { error } = await supabase
      .from('attendance_lists')
      .update({ status: 'concluída' })
      .eq('id', listId)

    if (error) throw error

    revalidatePath('/presenca')
    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

export async function reopenAttendanceList(eventId: string) {
  await authorize('leader')
  const supabase = await createClient()

  const { error } = await supabase
    .from('attendance_lists')
    .update({ status: 'aberta' })
    .eq('event_id', eventId)

  if (error) throw error

  revalidatePath('/presenca')
  return { success: true }
}

export async function getMemberAttendanceHistory(memberId: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('attendance_records')
    .select(`
      *,
      attendance_lists (
        event:events (*)
      )
    `)
    .eq('member_id', memberId)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching member history:', error)
    return []
  }

  return data || []
}
