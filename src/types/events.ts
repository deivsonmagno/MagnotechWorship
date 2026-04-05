export type EventType = 'culto' | 'ensaio' | 'reunião' | 'santa ceia' | 'especial'

export interface BandEvent {
  id: string
  title: string
  type: EventType
  date: string // ISO string for date
  time: string // format HH:mm
  location: string
  description: string | null
  created_at: string
  updated_at: string
}

// Zod schema-like structure for form validation (to be used with React Hook Form)
/*
export const eventSchema = z.object({
  title: z.string().min(3, 'O título deve ter pelo menos 3 caracteres'),
  type: z.enum(['culto', 'ensaio', 'reunião', 'santa ceia', 'especial']),
  date: z.date({
    required_error: "Selecione uma data",
  }),
  time: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Horário inválido (00:00)'),
  location: z.string().min(3, 'O local deve ter pelo menos 3 caracteres'),
  description: z.string().optional(),
})
*/
