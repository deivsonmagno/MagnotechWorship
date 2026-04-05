-- SQL para adicionar a coluna de Role na tabela de Profiles
-- Execute este comando no SQL Editor do seu projeto Supabase.

-- 1. Criar o tipo enum para roles (opcional, mas recomendado para integridade)
DO $$ BEGIN
    CREATE TYPE user_role AS ENUM ('super_admin', 'admin', 'leader', 'viewer');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

-- 2. Adicionar a coluna role à tabela profiles
ALTER TABLE IF EXISTS public.profiles 
ADD COLUMN IF NOT EXISTS role user_role DEFAULT 'viewer';

-- 3. (Opcional) Promover o primeiro usuário criado a super_admin
-- UPDATE public.profiles SET role = 'super_admin' WHERE id = 'YOUR_USER_ID';

-- 4. Garantir que o RLS permita que usuários leiam seu próprio perfil (já deve existir)
-- ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
