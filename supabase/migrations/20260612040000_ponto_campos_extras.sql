-- Adiciona campos de navegador, dispositivo e precisão GPS à tabela de pontos
ALTER TABLE public.pontos
  ADD COLUMN IF NOT EXISTS navegador   TEXT,
  ADD COLUMN IF NOT EXISTS dispositivo TEXT,
  ADD COLUMN IF NOT EXISTS precisao    NUMERIC(10, 2);
