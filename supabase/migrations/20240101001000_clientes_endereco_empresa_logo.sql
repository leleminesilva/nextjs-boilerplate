-- ============================================================
-- Migration 010 — Logo da Empresa
-- ============================================================
-- Nota: Endereços de clientes já existem na tabela `enderecos`
-- (migration anterior). Apenas logo_url é adicionado aqui.

ALTER TABLE public.empresas
  ADD COLUMN logo_url TEXT;
