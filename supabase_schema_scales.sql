-- Script SQL para o Módulo de Escalas no Supabase

-- 1. Tabela de Escalas (Scales)
-- Cada evento tem no máximo uma escala associada.
CREATE TABLE IF NOT EXISTS scales (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL UNIQUE REFERENCES events(id) ON DELETE CASCADE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Tabela de Integrantes da Escala (Scale Members)
-- Vincula um integrante a uma escala com uma função (instrumento) específica.
CREATE TABLE IF NOT EXISTS scale_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scale_id UUID NOT NULL REFERENCES scales(id) ON DELETE CASCADE,
  member_id UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  instrument_id UUID NOT NULL REFERENCES instruments(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  
  -- Evitar que o mesmo integrante seja escalado na mesma função no mesmo evento
  UNIQUE (scale_id, member_id, instrument_id)
);

-- 3. Trigger para atualizar o timestamp de updated_at na tabela scales
DROP TRIGGER IF EXISTS update_scales_updated_at ON scales;
CREATE TRIGGER update_scales_updated_at
  BEFORE UPDATE ON scales
  FOR EACH ROW
  EXECUTE PROCEDURE update_updated_at_column();

-- 4. Trigger para atualizar o timestamp de updated_at na tabela scale_members
DROP TRIGGER IF EXISTS update_scale_members_updated_at ON scale_members;
CREATE TRIGGER update_scale_members_updated_at
  BEFORE UPDATE ON scale_members
  FOR EACH ROW
  EXECUTE PROCEDURE update_updated_at_column();

-- 5. Comentários para documentação
COMMENT ON TABLE scales IS 'Tabela que centraliza a escala de um evento.';
COMMENT ON TABLE scale_members IS 'Tabela que vincula integrantes e instrumentos a uma escala específica.';
