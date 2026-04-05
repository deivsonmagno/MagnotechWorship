'use server'

import { createClient } from '@/lib/supabase/server'
import { startOfMonth, endOfMonth, addDays, format } from 'date-fns'

export async function getDashboardStats() {
  const supabase = await createClient()
  
  const now = new Date()
  const startMonth = startOfMonth(now).toISOString()
  const endMonth = endOfMonth(now).toISOString()
  const next7Days = addDays(now, 7).toISOString()

  // 1. Total Members
  const { count: totalMembers } = await supabase
    .from('members')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'ativo')

  // 2. Events this month
  const { count: eventsMonth } = await supabase
    .from('events')
    .select('*', { count: 'exact', head: true })
    .gte('date', startMonth)
    .lte('date', endMonth)

  // 3. Upcoming Events
  const { data: upcomingEvents } = await supabase
    .from('events')
    .select(`
      *,
      scales(id)
    `)
    .gte('date', now.toISOString())
    .lte('date', next7Days)
    .order('date', { ascending: true })
    .limit(4)

  // 4. Scales created for this month
  const { count: scalesMonth } = await supabase
    .from('scales')
    .select('*, events!inner(*)', { count: 'exact', head: true })
    .gte('events.date', startMonth)
    .lte('events.date', endMonth)

  // 5. Attendance Summary (Real)
  const { data: attendanceData } = await supabase
    .from('attendance_records')
    .select(`
      status,
      list:attendance_lists!inner(
        event:events!inner(date)
      )
    `)
    .gte('attendance_lists.events.date', startMonth)
    .lte('attendance_lists.events.date', endMonth)

  const totalRecords = attendanceData?.length || 0
  const presentRecords = attendanceData?.filter(r => r.status === 'presente' || r.status === 'atrasado').length || 0
  const averageAttendance = totalRecords > 0 ? Math.round((presentRecords / totalRecords) * 100) : 0

  return {
    totalMembers: totalMembers || 0,
    eventsMonth: eventsMonth || 0,
    scalesMonth: scalesMonth || 0,
    upcomingEvents: upcomingEvents || [],
    averageAttendance
  }
}
