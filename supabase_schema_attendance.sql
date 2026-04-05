-- Script SQL para o Módulo de Presença no Supabase

-- 1. Tabela de Listas de Presença (Attendance Lists)
-- Um evento tem uma única lista de presença.
CREATE TABLE IF NOT EXISTS attendance_lists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL UNIQUE REFERENCES events(id) ON DELETE CASCADE,
  status TEXT CHECK (status IN ('aberta', 'concluída')) DEFAULT 'aberta',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Tabela de Registros de Presença (Attendance Records)
-- Cada integrante na lista tem um status e uma observação.
CREATE TABLE IF NOT EXISTS attendance_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  list_id UUID NOT NULL REFERENCES attendance_lists(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('presente', 'ausente', 'atrasado')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  
  -- Um integrante só pode ter UM registro de presença por lista
  UNIQUE (list_id, member_id)
);

-- 3. Trigger para atualizar o timestamp de updated_at na tabela attendance_lists
DROP TRIGGER IF EXISTS update_attendance_lists_updated_at ON attendance_lists;
CREATE TRIGGER update_attendance_lists_updated_at
  BEFORE UPDATE ON attendance_lists
  FOR EACH ROW
  EXECUTE PROCEDURE update_updated_at_column();

-- 4. Trigger para atualizar o timestamp de updated_at na tabela attendance_records
DROP TRIGGER IF EXISTS update_attendance_records_updated_at ON attendance_records;
CREATE TRIGGER update_attendance_records_updated_at
  BEFORE UPDATE ON attendance_records
  FOR EACH ROW
  EXECUTE PROCEDURE update_updated_at_column();

-- 5. Comentários para documentação
COMMENT ON TABLE attendance_lists IS 'Tabela que centraliza a lista de presença por evento.';
COMMENT ON TABLE attendance_records IS 'Tabela que registra a presença individual de cada integrante em uma lista específica.';
COMMENT ON COLUMN attendance_records.status IS 'Status: presente, ausente ou atrasado.';
