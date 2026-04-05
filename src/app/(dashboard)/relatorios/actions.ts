'use server'

import { createClient } from '@/lib/supabase/server'
import { 
  DashboardStats, 
  MemberRanking, 
  EventTypeDistribution,
  AttendanceSummary
} from '@/types/reports'
import { startOfMonth, endOfMonth, format, subMonths } from 'date-fns'

export async function getDashboardStats(startDate: string, endDate: string): Promise<DashboardStats> {
  const supabase = await createClient()

  const [
    { count: totalMembers },
    { count: activeMembers },
    { count: totalEvents },
    { count: totalScales }
  ] = await Promise.all([
    supabase.from('members').select('*', { count: 'exact', head: true }),
    supabase.from('members').select('*', { count: 'exact', head: true }).eq('status', 'ativo'),
    supabase.from('events').select('*', { count: 'exact', head: true }).gte('date', startDate).lte('date', endDate),
    supabase.from('scales').select('*, event:events!inner(*)', { count: 'exact', head: true }).gte('events.date', startDate).lte('events.date', endDate)
  ])

  // Presença média
  const { data: attendanceData } = await supabase
    .from('attendance_records')
    .select(`
      status,
      list:attendance_lists!inner(
        event:events!inner(date)
      )
    `)
    .gte('attendance_lists.events.date', startDate)
    .lte('attendance_lists.events.date', endDate)

  const totalRecords = attendanceData?.length || 0
  const presentRecords = attendanceData?.filter(r => r.status === 'presente' || r.status === 'atrasado').length || 0
  const averageAttendance = totalRecords > 0 ? (presentRecords / totalRecords) * 100 : 0

  return {
    totalMembers: totalMembers || 0,
    activeMembers: activeMembers || 0,
    inactiveMembers: (totalMembers || 0) - (activeMembers || 0),
    totalEventsMonth: totalEvents || 0,
    averageAttendance,
    totalScalesMonth: totalScales || 0
  }
}

export async function getMemberScaleRankings(startDate: string, endDate: string): Promise<{ most: MemberRanking[], least: MemberRanking[] }> {
  const supabase = await createClient()

  // Buscar todos os registros de escala no período
  const { data: scaleMembers } = await supabase
    .from('scale_members')
    .select(`
      member_id,
      member:members(full_name),
      scale:scales!inner(
        event:events!inner(date)
      )
    `)
    .gte('scales.events.date', startDate)
    .lte('scales.events.date', endDate)

  const counts: Record<string, { name: string, count: number }> = {}
  
  scaleMembers?.forEach((sm: any) => {
    if (!counts[sm.member_id]) {
      counts[sm.member_id] = { name: sm.member?.full_name || 'Desconhecido', count: 0 }
    }
    counts[sm.member_id].count++
  })

  const sorted = Object.entries(counts)
    .map(([id, data]) => ({ id, name: data.name, count: data.count }))
    .sort((a, b) => b.count - a.count)

  return {
    most: sorted.slice(0, 5),
    least: sorted.reverse().slice(0, 5)
  }
}

export async function getMemberAttendanceRankings(startDate: string, endDate: string): Promise<{ best: MemberRanking[], worst: MemberRanking[] }> {
  const supabase = await createClient()

  const { data: records } = await supabase
    .from('attendance_records')
    .select(`
      member_id,
      status,
      member:members(full_name),
      list:attendance_lists!inner(
        event:events!inner(date)
      )
    `)
    .gte('attendance_lists.events.date', startDate)
    .lte('attendance_lists.events.date', endDate)

  const stats: Record<string, { name: string, present: number, total: number }> = {}

  records?.forEach((r: any) => {
    if (!stats[r.member_id]) {
      stats[r.member_id] = { name: r.member?.full_name || 'Desconhecido', present: 0, total: 0 }
    }
    stats[r.member_id].total++
    if (r.status === 'presente' || r.status === 'atrasado') {
      stats[r.member_id].present++
    }
  })

  const rankings = Object.entries(stats)
    .map(([id, data]) => ({ 
      id, 
      name: data.name, 
      count: data.total, 
      percentage: (data.present / data.total) * 100 
    }))
    .filter(r => r.count >= 2) // Mínimo de 2 participações para entrar no ranking

  const best = [...rankings].sort((a, b) => (b.percentage || 0) - (a.percentage || 0)).slice(0, 5)
  const worst = [...rankings].sort((a, b) => (a.percentage || 0) - (b.percentage || 0)).slice(0, 5)

  return { best, worst }
}

export async function getEventTypeDistribution(startDate: string, endDate: string): Promise<EventTypeDistribution[]> {
  const supabase = await createClient()

  const { data: events } = await supabase
    .from('events')
    .select('type')
    .gte('date', startDate)
    .lte('date', endDate)

  const counts: Record<string, number> = {}
  events?.forEach(e => {
    counts[e.type] = (counts[e.type] || 0) + 1
  })

  const colors: Record<string, string> = {
    'culto': '#3b82f6',
    'ensaio': '#8b5cf6',
    'reunião': '#f59e0b',
    'santa ceia': '#ef4444',
    'especial': '#10b981'
  }

  return Object.entries(counts).map(([type, count]) => ({
    type: type.charAt(0).toUpperCase() + type.slice(1),
    count,
    color: colors[type] || '#94a3b8'
  }))
}

export async function getAttendanceTrend() {
  const supabase = await createClient()
  const months = [5, 4, 3, 2, 1, 0] // Últimos 6 meses
  
  const trend = await Promise.all(months.reverse().map(async (m) => {
    const date = subMonths(new Date(), m)
    const start = format(startOfMonth(date), 'yyyy-MM-dd')
    const end = format(endOfMonth(date), 'yyyy-MM-dd')

    const { data } = await supabase
      .from('attendance_records')
      .select('status, list:attendance_lists!inner(event:events!inner(date))')
      .gte('attendance_lists.events.date', start)
      .lte('attendance_lists.events.date', end)

    const total = data?.length || 0
    const present = data?.filter(r => r.status === 'presente' || r.status === 'atrasado').length || 0
    
    return {
      name: format(date, 'MMM', { locale: import('date-fns/locale').then(m => m.ptBR) as any }), // Simplified
      percentage: total > 0 ? Math.round((present / total) * 100) : 0
    }
  }))

  // Temporary fix for the dynamic locale import in Trend
  const trendFixed = await Promise.all(months.map(async (m) => {
     const date = subMonths(new Date(), m)
     const start = format(startOfMonth(date), 'yyyy-MM-dd')
     const end = format(endOfMonth(date), 'yyyy-MM-dd')
     // Use string for month to avoid async locale issues in heavy loop
     const monthNames = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']
     
     const { data } = await supabase
      .from('attendance_records')
      .select('status, list:attendance_lists!inner(event:events!inner(date))')
      .gte('attendance_lists.events.date', start)
      .lte('attendance_lists.events.date', end)

    const total = data?.length || 0
    const present = data?.filter(r => r.status === 'presente' || r.status === 'atrasado').length || 0

     return {
       name: monthNames[date.getMonth()],
       percentage: total > 0 ? Math.round((present / total) * 100) : 0
     }
  }))

  return trendFixed.reverse()
}

export async function getExportData(type: 'scales' | 'attendance' | 'members', startDate?: string, endDate?: string) {
  const supabase = await createClient()

  if (type === 'members') {
    const { data } = await supabase
      .from('members')
      .select('full_name, email, phone, status, created_at')
    return data || []
  }

  if (type === 'scales') {
    const query = supabase
      .from('scale_members')
      .select(`
        id,
        member:members(full_name),
        instrument:instruments(name),
        scale:scales!inner(
          event:events!inner(title, date, time)
        )
      `)
    
    if (startDate) query.gte('scales.events.date', startDate)
    if (endDate) query.lte('scales.events.date', endDate)

    const { data } = await query
    return (data || []).map((sm: any) => ({
      evento: sm.scale?.event?.title,
      data: format(new Date(sm.scale?.event?.date), 'dd/MM/yyyy'),
      horário: sm.scale?.event?.time,
      integrante: sm.member?.full_name,
      instrumento: sm.instrument?.name
    }))
  }

  if (type === 'attendance') {
    const query = supabase
      .from('attendance_records')
      .select(`
        status,
        notes,
        member:members(full_name),
        list:attendance_lists!inner(
          event:events!inner(title, date)
        )
      `)
    
    if (startDate) query.gte('attendance_lists.events.date', startDate)
    if (endDate) query.lte('attendance_lists.events.date', endDate)

    const { data } = await query
    return (data || []).map((r: any) => ({
      evento: r.list?.event?.title,
      data: format(new Date(r.list?.event?.date), 'dd/MM/yyyy'),
      integrante: r.member?.full_name,
      status: r.status,
      obs: r.notes || ''
    }))
  }

  return []
}
