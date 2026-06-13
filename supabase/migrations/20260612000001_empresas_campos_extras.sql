-- Migration: Adiciona campos de endereço detalhado na tabela empresas
ALTER TABLE public.empresas
  ADD COLUMN IF NOT EXISTS numero      TEXT,
  ADD COLUMN IF NOT EXISTS bairro      TEXT,
  ADD COLUMN IF NOT EXISTS complemento TEXT;
