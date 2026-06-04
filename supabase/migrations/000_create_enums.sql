-- ============================================================
-- ALL DOMAIN ENUMS
-- Run this migration first (000) — all tables depend on it.
-- ============================================================

-- Roles / cargos de usuário
CREATE TYPE public.cargo_enum AS ENUM (
  'administrador',
  'gestor',
  'vendedor',
  'montador',
  'estoquista',
  'financeiro'
);

-- Plano de assinatura da empresa (SaaS)
CREATE TYPE public.plano_enum AS ENUM (
  'basico',
  'profissional',
  'enterprise'
);

-- Ciclo de vida do orçamento
CREATE TYPE public.orcamento_status_enum AS ENUM (
  'em_elaboracao',       -- rascunho em edição pelo vendedor
  'aguardando_aprovacao',-- enviado ao cliente, aguardando retorno
  'aprovado',            -- cliente aprovou; gera OS e contas a receber
  'reprovado',           -- cliente recusou
  'cancelado',           -- cancelado internamente
  'faturado'             -- nota / recibo emitido
);

-- Ciclo de vida da ordem de serviço
CREATE TYPE public.ordem_servico_status_enum AS ENUM (
  'aberta',              -- OS criada a partir de orçamento aprovado
  'em_fabricacao',       -- peças em produção (têmpera, lapidação etc.)
  'aguardando_instalacao',-- produção concluída, aguarda agendamento
  'em_instalacao',       -- montador em campo
  'concluida',           -- instalação realizada e confirmada
  'cancelada'
);

-- Tipos de evento na agenda
CREATE TYPE public.tipo_evento_enum AS ENUM (
  'medicao',             -- visita técnica de medição (responsabilidade do vendedor)
  'instalacao',          -- montagem em campo (responsabilidade do montador)
  'assistencia_tecnica', -- retorno por garantia ou problema
  'retorno',             -- retorno comercial / follow-up
  'entrega',             -- entrega de material sem instalação
  'visita_comercial'     -- prospecção ou visita de venda
);

-- Status do evento na agenda
CREATE TYPE public.status_evento_enum AS ENUM (
  'agendado',            -- confirmado no calendário
  'em_deslocamento',     -- equipe saiu para o local
  'em_andamento',        -- serviço iniciado no local
  'realizado',           -- concluído com sucesso
  'cancelado',
  'reagendado'
);

-- Tipos de endereço do cliente
CREATE TYPE public.tipo_endereco_enum AS ENUM (
  'residencial',
  'comercial',
  'obra',                -- endereço de instalação em obra
  'outros'
);

-- Natureza do lançamento financeiro
CREATE TYPE public.financeiro_tipo_enum AS ENUM (
  'receita',
  'despesa'
);

-- Categoria do lançamento financeiro
CREATE TYPE public.financeiro_categoria_enum AS ENUM (
  -- receitas
  'venda_produto',
  'venda_servico',
  'comissao_recebida',
  -- despesas
  'fornecedor',
  'folha_pagamento',
  'comissao_paga',       -- comissão a vendedor ou montador
  'aluguel',
  'transporte',
  'outros'
);
