-- Script SQL para a tabela de Eventos no Supabase

-- 1. Tabela de Eventos
CREATE TABLE IF NOT EXISTS events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('culto', 'ensaio', 'reunião', 'santa ceia', 'especial')),
  date DATE NOT NULL,
  time TEXT NOT NULL, -- Formato 00:00
  location TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Função para atualizar o timestamp de updated_at (caso não exista ainda)
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- 3. Trigger para updated_at na tabela events
DROP TRIGGER IF EXISTS update_events_updated_at ON events;
CREATE TRIGGER update_events_updated_at
  BEFORE UPDATE ON events
  FOR EACH ROW
  EXECUTE PROCEDURE update_updated_at_column();

-- 4. Comentários para documentação (opcional)
COMMENT ON COLUMN events.type IS 'Tipo do evento: culto, ensaio, reunião, santa ceia ou especial';
COMMENT ON COLUMN events.time IS 'Horário do evento no formato HH:mm';
