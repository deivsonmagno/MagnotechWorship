'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { ScaleMember, Scale } from '@/types/scales'
import { authorize } from '@/lib/auth-utils'

export async function getEventsWithScales(filters?: {
  startDate?: string
  endDate?: string
  memberId?: string
}) {
  const supabase = await createClient()

  // 1. Primeiro buscamos os eventos no período
  let eventsQuery = supabase
    .from('events')
    .select(`
      *,
      scales (
        *,
        scale_members (
          *,
          member:members(*),
          instrument:instruments(*)
        )
      )
    `)

  if (filters?.startDate) {
    eventsQuery = eventsQuery.gte('date', filters.startDate)
  }

  if (filters?.endDate) {
    eventsQuery = eventsQuery.lte('date', filters.endDate)
  }

  const { data: events, error } = await eventsQuery.order('date', { ascending: true })

  if (error) {
    console.error('Error fetching events with scales:', error)
    return []
  }

  // 2. Se houver filtro por integrante, filtramos no JS (Supabase nested filter é complexo em 1-to-1-to-many)
  if (filters?.memberId) {
    return (events || []).filter(event => 
      event.scales?.[0]?.scale_members?.some((sm: any) => sm.member_id === filters.memberId)
    )
  }

  return events || []
}

export async function getScaleByEventId(eventId: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('scales')
    .select(`
      *,
      scale_members (
        *,
        member:members(*),
        instrument:instruments(*)
      )
    `)
    .eq('event_id', eventId)
    .single()

  if (error && error.code !== 'PGRST116') { // PGRST116 is "No rows found"
    console.error('Error fetching scale by event:', error)
    return null
  }

  return data
}

/**
 * Garante que uma escala exista para o evento.
 * Se já existir, retorna o ID. Se não, cria e retorna.
 */
async function ensureScaleExists(eventId: string) {
  const supabase = await createClient()

  const { data: existingScale } = await supabase
    .from('scales')
    .select('id')
    .eq('event_id', eventId)
    .single()

  if (existingScale) return existingScale.id

  const { data: newScale, error: createError } = await supabase
    .from('scales')
    .insert([{ event_id: eventId }])
    .select('id')
    .single()

  if (createError) throw createError
  return newScale.id
}

export async function addScaleMember(payload: {
  eventId: string
  memberId: string
  instrumentId: string
}) {
  await authorize('leader')
  const supabase = await createClient()

  try {
    const scaleId = await ensureScaleExists(payload.eventId)

    const { error } = await supabase
      .from('scale_members')
      .insert([{
        scale_id: scaleId,
        member_id: payload.memberId,
        instrument_id: payload.instrumentId
      }])

    if (error) {
      if (error.code === '23505') { // Unique constraint violation
        throw new Error('Este integrante já está escalado nesta função para este evento.')
      }
      throw error
    }

    revalidatePath('/escalas')
    return { success: true }
  } catch (err: any) {
    return { success: false, error: err.message }
  }
}

export async function removeScaleMember(scaleMemberId: string) {
  await authorize('leader')
  const supabase = await createClient()

  const { error } = await supabase
    .from('scale_members')
    .delete()
    .eq('id', scaleMemberId)

  if (error) throw error

  revalidatePath('/escalas')
  return { success: true }
}

export async function updateScaleNotes(eventId: string, notes: string) {
  await authorize('leader')
  const supabase = await createClient()

  const scaleId = await ensureScaleExists(eventId)

  const { error } = await supabase
    .from('scales')
    .update({ notes })
    .eq('id', scaleId)

  if (error) throw error

  revalidatePath('/escalas')
  return { success: true }
}

export async function deleteScale(eventId: string) {
  await authorize('leader')
  const supabase = await createClient()

  const { error } = await supabase
    .from('scales')
    .delete()
    .eq('event_id', eventId)

  if (error) throw error

  revalidatePath('/escalas')
  return { success: true }
}
