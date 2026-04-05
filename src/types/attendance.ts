import { BandEvent } from './events'
import { Member } from './members'

export type AttendanceStatus = 'presente' | 'ausente' | 'atrasado'
export type AttendanceListStatus = 'aberta' | 'concluída'

export interface AttendanceList {
  id: string
  event_id: string
  status: AttendanceListStatus
  created_at: string
  updated_at: string
  
  // Joins
  event?: BandEvent
  records?: AttendanceRecord[]
}

export interface AttendanceRecord {
  id: string
  list_id: string
  member_id: string
  status: AttendanceStatus
  notes: string | null
  created_at: string
  updated_at: string
  
  // Joins
  member?: Member
}

export interface AttendanceWithDetails extends AttendanceList {
  event: BandEvent
  records: (AttendanceRecord & {
    member: Member
  })[]
}
