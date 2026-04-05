-- Script SQL para o Supabase

-- 1. Tabela de Instrumentos
CREATE TABLE IF NOT EXISTS instruments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  category TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Inserir instrumentos iniciais (opcional)
INSERT INTO instruments (name, category) 
VALUES
  ('Violão', 'Cordas'),
  ('Guitarra', 'Cordas'),
  ('Contrabaixo', 'Cordas'),
  ('Bateria', 'Percussão'),
  ('Teclado', 'Teclas'),
  ('Piano', 'Teclas'),
  ('Vocal (Soprano)', 'Voz'),
  ('Vocal (Contralto)', 'Voz'),
  ('Vocal (Tenor)', 'Voz'),
  ('Saxofone', 'Sopro'),
  ('Violino', 'Cordas'),
  ('Backing Vocal', 'Voz'),
  ('Dirigente de Louvor', 'Voz')
ON CONFLICT (name) DO NOTHING;

-- 2. Tabela de Integrantes
CREATE TABLE IF NOT EXISTS members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  photo_url TEXT,
  phone TEXT,
  main_instrument_id UUID REFERENCES instruments(id),
  is_assiduous BOOLEAN DEFAULT false,
  status TEXT CHECK (status IN ('ativo', 'inativo')) DEFAULT 'ativo',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Tabela de Relacionamento INTEGRANTES <-> INSTRUMENTOS (Secundários)
CREATE TABLE IF NOT EXISTS member_instruments (
  member_id UUID REFERENCES members(id) ON DELETE CASCADE,
  instrument_id UUID REFERENCES instruments(id) ON DELETE CASCADE,
  is_main BOOLEAN DEFAULT false,
  PRIMARY KEY (member_id, instrument_id)
);

-- 4. Função para atualizar o timestamp de updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

DROP TRIGGER IF EXISTS update_members_updated_at ON members;
CREATE TRIGGER update_members_updated_at
  BEFORE UPDATE ON members
  FOR EACH ROW
  EXECUTE PROCEDURE update_updated_at_column();
