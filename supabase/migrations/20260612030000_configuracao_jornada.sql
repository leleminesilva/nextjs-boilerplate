-- ============================================================
-- Migration: Configuração de Jornada de Trabalho
-- ============================================================

CREATE TABLE public.configuracao_jornada (
  id          UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id  UUID    NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
  dia_semana  SMALLINT NOT NULL CHECK (dia_semana BETWEEN 0 AND 6),
  -- 0 = domingo, 1 = segunda, 2 = terça, 3 = quarta,
  -- 4 = quinta, 5 = sexta, 6 = sábado

  entrada_1   TIME,   -- início do 1º período
  saida_1     TIME,   -- fim do 1º período (saída p/ almoço)
  entrada_2   TIME,   -- início do 2º período (retorno)
  saida_2     TIME,   -- fim do 2º período (saída final)

  ativo       BOOLEAN NOT NULL DEFAULT true,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE (empresa_id, dia_semana)
);

CREATE INDEX idx_jornada_empresa ON public.configuracao_jornada (empresa_id);

CREATE TRIGGER trg_jornada_updated_at
  BEFORE UPDATE ON public.configuracao_jornada
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.configuracao_jornada ENABLE ROW LEVEL SECURITY;

CREATE POLICY "jornada_select"
  ON public.configuracao_jornada FOR SELECT
  USING (empresa_id = public.auth_empresa_id());

CREATE POLICY "jornada_upsert_admin"
  ON public.configuracao_jornada FOR ALL
  USING (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() = 'administrador'
  )
  WITH CHECK (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() = 'administrador'
  );

-- ============================================================
-- Jornada padrão: Seg–Qui 07:30–12:00 / 13:30–18:00
--                 Sex     07:30–12:00 / 13:30–17:00
-- ============================================================
DO $$
DECLARE
  v_empresa_id UUID;
BEGIN
  SELECT id INTO v_empresa_id FROM public.empresas LIMIT 1;
  IF v_empresa_id IS NULL THEN RETURN; END IF;

  INSERT INTO public.configuracao_jornada
    (empresa_id, dia_semana, entrada_1, saida_1, entrada_2, saida_2, ativo)
  VALUES
    (v_empresa_id, 0, NULL,    NULL,    NULL,    NULL,    false), -- domingo
    (v_empresa_id, 1, '07:30', '12:00', '13:30', '18:00', true),  -- segunda
    (v_empresa_id, 2, '07:30', '12:00', '13:30', '18:00', true),  -- terça
    (v_empresa_id, 3, '07:30', '12:00', '13:30', '18:00', true),  -- quarta
    (v_empresa_id, 4, '07:30', '12:00', '13:30', '18:00', true),  -- quinta
    (v_empresa_id, 5, '07:30', '12:00', '13:30', '17:00', true),  -- sexta
    (v_empresa_id, 6, NULL,    NULL,    NULL,    NULL,    false)  -- sábado
  ON CONFLICT (empresa_id, dia_semana) DO NOTHING;
END;
$$;
