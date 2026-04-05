'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { Member, MemberStatus, Instrument } from '@/types/members'
import { authorize } from '@/lib/auth-utils'

export async function getMembers(filters?: {
  search?: string
  status?: MemberStatus
  instrumentId?: string
  isAssiduous?: boolean
}) {
  const supabase = await createClient()

  let query = supabase
    .from('members')
    .select(`
      *,
      main_instrument:instruments!members_main_instrument_id_fkey(*),
      member_instruments!member_instruments_member_id_fkey(
        instrument:instruments(*)
      )
    `)

  if (filters?.search) {
    query = query.ilike('full_name', `%${filters.search}%`)
  }

  if (filters?.status) {
    query = query.eq('status', filters.status)
  }

  if (filters?.instrumentId) {
    query = query.eq('main_instrument_id', filters.instrumentId)
  }

  if (filters?.isAssiduous !== undefined) {
    query = query.eq('is_assiduous', filters.isAssiduous)
  }

  const { data, error } = await query.order('full_name', { ascending: true })

  if (error) {
    console.error('Error fetching members:', error)
    return []
  }

  return (data || []).map(member => {
    const secondary_instruments = (member.member_instruments as unknown as Array<{ instrument: Instrument }>)
      ?.map(mi => mi.instrument)
      .filter(inst => inst.id !== member.main_instrument_id) || []

    return {
      ...member,
      secondary_instruments
    }
  }) as Member[]
}

export async function getInstruments() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('instruments')
    .select('*')
    .order('name', { ascending: true })

  if (error) {
    console.error('Error fetching instruments:', error)
    return []
  }

  return data as Instrument[]
}

export async function upsertMember(
  memberData: Partial<Member> & { secondary_instrument_ids?: string[] },
  id?: string
) {
  await authorize('admin')
  const supabase = await createClient()

  const { secondary_instrument_ids, ...data } = memberData

  let memberId = id

  if (id) {
    // Update
    const { error } = await supabase
      .from('members')
      .update(data)
      .eq('id', id)

    if (error) throw error
  } else {
    // Create
    const { data: newMember, error } = await supabase
      .from('members')
      .insert([data])
      .select()
      .single()

    if (error) throw error
    memberId = newMember.id
  }

  // Phase 3: Robust Secondary Instruments Handling (DIFF approach)
  if (memberId && secondary_instrument_ids) {
    // 1. Get current associations
    const { data: currentAssociations, error: fetchError } = await supabase
      .from('member_instruments')
      .select('instrument_id')
      .eq('member_id', memberId)

    if (fetchError) throw fetchError

    const currentIds = currentAssociations?.map(a => a.instrument_id) || []
    const newIds = secondary_instrument_ids

    // 2. Identify changes
    const toDelete = currentIds.filter(cid => !newIds.includes(cid))
    const toInsert = newIds.filter(nid => !currentIds.includes(nid))

    // 3. Execution
    if (toDelete.length > 0) {
      const { error: delError } = await supabase
        .from('member_instruments')
        .delete()
        .eq('member_id', memberId)
        .in('instrument_id', toDelete)

      if (delError) throw delError
    }

    if (toInsert.length > 0) {
      const inserts = toInsert.map(instId => ({
        member_id: memberId!,
        instrument_id: instId,
        is_main: false
      }))

      const { error: insError } = await supabase
        .from('member_instruments')
        .insert(inserts)

      if (insError) throw insError
    }
  }

  revalidatePath('/integrantes')
  return { success: true, id: memberId }
}

export async function deleteMember(id: string) {
  await authorize('admin')
  const supabase = await createClient()

  // member_instruments will be deleted by Cascade if set up in DB, 
  // but we'll do it manually just in case or if cascade is missing.
  await supabase
    .from('member_instruments')
    .delete()
    .eq('member_id', id)

  const { error } = await supabase
    .from('members')
    .delete()
    .eq('id', id)

  if (error) throw error

  revalidatePath('/integrantes')
  return { success: true }
}
