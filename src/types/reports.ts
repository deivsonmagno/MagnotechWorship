export interface DashboardStats {
  totalMembers: number
  activeMembers: number
  inactiveMembers: number
  totalEventsMonth: number
  averageAttendance: number
  totalScalesMonth: number
}

export interface MemberRanking {
  id: string
  name: string
  count: number
  percentage?: number
}

export interface EventTypeDistribution {
  type: string
  count: number
  color?: string
}

export interface AttendanceSummary {
  present: number
  absent: number
  late: number
}

export interface ReportData {
  stats: DashboardStats
  mostScaled: MemberRanking[]
  leastScaled: MemberRanking[]
  bestAttendance: MemberRanking[]
  worstAttendance: MemberRanking[]
  eventDistribution: EventTypeDistribution[]
  attendanceOverTime: {
    name: string
    percentage: number
  }[]
}
