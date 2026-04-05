'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { BandEvent, EventType } from '@/types/events'
import { authorize } from '@/lib/auth-utils'

export async function getEvents(filters?: {
  search?: string
  type?: EventType
  startDate?: string
  endDate?: string
}) {
  const supabase = await createClient()

  let query = supabase
    .from('events')
    .select('*')

  if (filters?.search) {
    query = query.ilike('title', `%${filters.search}%`)
  }

  if (filters?.type) {
    query = query.eq('type', filters.type)
  }

  if (filters?.startDate) {
    query = query.gte('date', filters.startDate)
  }

  if (filters?.endDate) {
    query = query.lte('date', filters.endDate)
  }

  const { data, error } = await query.order('date', { ascending: true })

  if (error) {
    console.error('Error fetching events:', error)
    return []
  }

  return data as BandEvent[]
}

export async function upsertEvent(
  eventData: Partial<BandEvent>,
  id?: string
) {
  await authorize('admin')
  const supabase = await createClient()

  if (id) {
    // Update
    const { error } = await supabase
      .from('events')
      .update(eventData)
      .eq('id', id)

    if (error) throw error
  } else {
    // Create
    const { error } = await supabase
      .from('events')
      .insert([eventData])

    if (error) throw error
  }

  revalidatePath('/eventos')
  return { success: true }
}

export async function deleteEvent(id: string) {
  await authorize('admin')
  const supabase = await createClient()

  const { error } = await supabase
    .from('events')
    .delete()
    .eq('id', id)

  if (error) throw error

  revalidatePath('/eventos')
  return { success: true }
}
