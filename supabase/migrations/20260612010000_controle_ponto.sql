-- ============================================================
-- Migration: Controle de Ponto e Presença
-- ============================================================

CREATE TABLE public.pontos (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  empresa_id          UUID NOT NULL REFERENCES public.empresas(id) ON DELETE CASCADE,
  usuario_id          UUID NOT NULL REFERENCES public.usuarios(id) ON DELETE CASCADE,

  data                DATE NOT NULL,

  entrada             TIMESTAMPTZ,
  saida_almoco        TIMESTAMPTZ,
  retorno_almoco      TIMESTAMPTZ,
  saida               TIMESTAMPTZ,

  tipo_registro       TEXT NOT NULL DEFAULT 'empresa'
                        CHECK (tipo_registro IN ('empresa','obra','cliente','externo')),

  latitude            NUMERIC(10,7),
  longitude           NUMERIC(10,7),
  endereco            TEXT,

  observacao          TEXT,

  status_ocorrencia   TEXT DEFAULT 'nenhuma'
                        CHECK (status_ocorrencia IN ('nenhuma','pendente','aprovada','rejeitada')),
  analisado_por       UUID REFERENCES public.usuarios(id),
  analisado_em        TIMESTAMPTZ,

  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE (usuario_id, data)
);

-- Índices
CREATE INDEX idx_pontos_empresa   ON public.pontos (empresa_id);
CREATE INDEX idx_pontos_usuario   ON public.pontos (usuario_id);
CREATE INDEX idx_pontos_data      ON public.pontos (data);
CREATE INDEX idx_pontos_ocorrencia ON public.pontos (status_ocorrencia) WHERE status_ocorrencia = 'pendente';

-- Trigger updated_at
CREATE TRIGGER trg_pontos_updated_at
  BEFORE UPDATE ON public.pontos
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- RLS
ALTER TABLE public.pontos ENABLE ROW LEVEL SECURITY;

-- Usuário vê apenas seus próprios registros
CREATE POLICY "pontos_select_proprio"
  ON public.pontos FOR SELECT
  USING (
    empresa_id = public.auth_empresa_id()
    AND (
      usuario_id = auth.uid()
      OR public.auth_cargo() IN ('administrador', 'gestor')
    )
  );

-- Usuário insere apenas para si mesmo
CREATE POLICY "pontos_insert_proprio"
  ON public.pontos FOR INSERT
  WITH CHECK (
    empresa_id = public.auth_empresa_id()
    AND usuario_id = auth.uid()
  );

-- Usuário atualiza apenas seus próprios registros; admin pode atualizar qualquer um
CREATE POLICY "pontos_update"
  ON public.pontos FOR UPDATE
  USING (
    empresa_id = public.auth_empresa_id()
    AND (
      usuario_id = auth.uid()
      OR public.auth_cargo() IN ('administrador', 'gestor')
    )
  );

-- Somente admin pode excluir
CREATE POLICY "pontos_delete_admin"
  ON public.pontos FOR DELETE
  USING (
    empresa_id = public.auth_empresa_id()
    AND public.auth_cargo() = 'administrador'
  );
