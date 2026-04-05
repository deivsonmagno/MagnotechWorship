import { BandEvent } from './events'
import { Member, Instrument } from './members'

export interface Scale {
  id: string
  event_id: string
  notes: string | null
  created_at: string
  updated_at: string
  
  // Joins
  event?: BandEvent
  members?: ScaleMember[]
}

export interface ScaleMember {
  id: string
  scale_id: string
  member_id: string
  instrument_id: string
  created_at: string
  updated_at: string
  
  // Joins
  member?: Member
  instrument?: Instrument
}

export type ScaleWithDetails = Scale & {
  event: BandEvent
  members: (ScaleMember & {
    member: Member
    instrument: Instrument
  })[]
}
