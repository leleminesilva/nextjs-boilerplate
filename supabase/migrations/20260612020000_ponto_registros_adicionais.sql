-- ============================================================
-- Migration: Registros adicionais de ponto
-- ============================================================

CREATE TABLE public.ponto_registros_adicionais (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id  UUID NOT NULL REFERENCES public.empresas(id)  ON DELETE CASCADE,
  usuario_id  UUID NOT NULL REFERENCES public.usuarios(id)  ON DELETE CASCADE,
  ponto_id    UUID             REFERENCES public.pontos(id) ON DELETE SET NULL,

  registrado_em TIMESTAMPTZ NOT NULL DEFAULT now(),

  latitude    NUMERIC(10,7) NOT NULL,
  longitude   NUMERIC(10,7) NOT NULL,
  endereco    TEXT,

  observacao  TEXT NOT NULL,

  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_pra_empresa  ON public.ponto_registros_adicionais (empresa_id);
CREATE INDEX idx_pra_usuario  ON public.ponto_registros_adicionais (usuario_id);
CREATE INDEX idx_pra_ponto    ON public.ponto_registros_adicionais (ponto_id);
CREATE INDEX idx_pra_data     ON public.ponto_registros_adicionais (registrado_em);

CREATE TRIGGER trg_pra_updated_at
  BEFORE UPDATE ON public.ponto_registros_adicionais
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.ponto_registros_adicionais ENABLE ROW LEVEL SECURITY;

CREATE POLICY "pra_select"
  ON public.ponto_registros_adicionais FOR SELECT
  USING (
    empresa_id = public.auth_empresa_id()
    AND (
      usuario_id = auth.uid()
      OR public.auth_cargo() IN ('administrador', 'gestor')
    )
  );

CREATE POLICY "pra_insert"
  ON public.ponto_registros_adicionais FOR INSERT
  WITH CHECK (
    empresa_id = public.auth_empresa_id()
    AND usuario_id = auth.uid()
  );

CREATE POLICY "pra_delete_admin"
  ON public.ponto_registros_adicionais FOR DELETE
  USING (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() = 'administrador'
  );
