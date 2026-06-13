-- ============================================================
-- Migration 011 — Validade configurável por orçamento
-- ============================================================

ALTER TABLE public.orcamentos
  ADD COLUMN validade_dias INTEGER NOT NULL DEFAULT 15;

COMMENT ON COLUMN public.orcamentos.validade_dias IS
  'Quantidade de dias que o orçamento permanece válido';
