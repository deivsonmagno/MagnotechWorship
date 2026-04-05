export type MemberStatus = 'ativo' | 'inativo'

export interface Instrument {
  id: string
  name: string
  category: string
}

export interface Member {
  id: string
  full_name: string
  photo_url: string | null
  phone: string | null
  main_instrument_id: string
  is_assiduous: boolean
  status: MemberStatus
  notes: string | null
  created_at: string
  updated_at: string
  
  // Joins
  main_instrument?: Instrument
  secondary_instruments?: Instrument[]
}

export interface MemberInstrument {
  member_id: string
  instrument_id: string
  is_main: boolean
}

// Zod schema-like structure for form validation (to be used with React Hook Form)
/*
export const memberSchema = z.object({
  full_name: z.string().min(3, 'O nome deve ter pelo menos 3 caracteres'),
  photo_url: z.string().url('URL de foto inválida').optional().or(z.literal('')),
  phone: z.string().optional(),
  main_instrument_id: z.string().min(1, 'Selecione um instrumento principal'),
  secondary_instrument_ids: z.array(z.string()).optional(),
  is_assiduous: z.boolean().default(false),
  status: z.enum(['ativo', 'inativo']).default('ativo'),
  notes: z.string().optional(),
})
*/
