// Auto-regenerate after schema changes:
// npx supabase gen types typescript --project-id hvrztiyborlfaigjimos > src/types/supabase.ts

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type TipoClienteEnum = 'pessoa_fisica' | 'pessoa_juridica'

export type OrcamentoStatus = 'rascunho' | 'enviado' | 'aprovado' | 'rejeitado' | 'cancelado'

export type LancamentoTipo       = 'receita' | 'despesa'
export type LancamentoStatus     = 'aberto'  | 'pago'    | 'cancelado'

export type MovimentacaoTipo     = 'entrada' | 'saida'   | 'ajuste'

export type CompromissoStatus = 'agendado' | 'concluido' | 'cancelado'

// ── Enums (mirrors 000_create_enums.sql) ─────────────────────────────────────

export type CargoEnum =
  | 'administrador'
  | 'gestor'
  | 'gerente'
  | 'vendedor'
  | 'montador'
  | 'operacional'
  | 'estoquista'
  | 'financeiro'

export type PlanoEnum = 'basico' | 'profissional' | 'enterprise'

export type OrcamentoStatusEnum =
  | 'em_elaboracao'
  | 'aguardando_aprovacao'
  | 'aprovado'
  | 'reprovado'
  | 'cancelado'
  | 'faturado'

export type OrdemServicoStatusEnum =
  | 'aberta'
  | 'em_fabricacao'
  | 'aguardando_instalacao'
  | 'em_instalacao'
  | 'concluida'
  | 'cancelada'

export type TipoEventoEnum =
  | 'medicao'
  | 'instalacao'
  | 'assistencia_tecnica'
  | 'retorno'
  | 'entrega'
  | 'visita_comercial'

export type StatusEventoEnum =
  | 'agendado'
  | 'em_deslocamento'
  | 'em_andamento'
  | 'realizado'
  | 'cancelado'
  | 'reagendado'

export type TipoEnderecoEnum = 'residencial' | 'comercial' | 'obra' | 'outros'

export type FinanceiroTipoEnum = 'receita' | 'despesa'

export type FinanceiroCategoriaEnum =
  | 'venda_produto'
  | 'venda_servico'
  | 'comissao_recebida'
  | 'fornecedor'
  | 'folha_pagamento'
  | 'comissao_paga'
  | 'aluguel'
  | 'transporte'
  | 'outros'

// ── Database ──────────────────────────────────────────────────────────────────

export type Database = {
  public: {
    Tables: {
      empresas: {
        Row: {
          id: string
          razao_social: string
          nome_fantasia: string | null
          cnpj: string
          telefone: string | null
          email: string | null
          logo_url: string | null
          endereco: string | null
          numero: string | null
          bairro: string | null
          cidade: string | null
          estado: string | null
          cep: string | null
          complemento: string | null
          plano: PlanoEnum
          ativo: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          razao_social: string
          nome_fantasia?: string | null
          cnpj: string
          telefone?: string | null
          email?: string | null
          logo_url?: string | null
          endereco?: string | null
          numero?: string | null
          bairro?: string | null
          cidade?: string | null
          estado?: string | null
          cep?: string | null
          complemento?: string | null
          plano?: PlanoEnum
          ativo?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          razao_social?: string
          nome_fantasia?: string | null
          cnpj?: string
          telefone?: string | null
          email?: string | null
          logo_url?: string | null
          endereco?: string | null
          numero?: string | null
          bairro?: string | null
          cidade?: string | null
          estado?: string | null
          cep?: string | null
          complemento?: string | null
          plano?: PlanoEnum
          ativo?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      clientes: {
        Row: {
          id: string
          empresa_id: string
          criado_por: string
          tipo: TipoClienteEnum
          nome: string
          cpf_cnpj: string | null
          email: string | null
          telefone: string | null
          observacoes: string | null
          ativo: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          empresa_id: string
          criado_por: string
          tipo?: TipoClienteEnum
          nome: string
          cpf_cnpj?: string | null
          email?: string | null
          telefone?: string | null
          observacoes?: string | null
          ativo?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          tipo?: TipoClienteEnum
          nome?: string
          cpf_cnpj?: string | null
          email?: string | null
          telefone?: string | null
          observacoes?: string | null
          ativo?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "clientes_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clientes_criado_por_fkey"
            columns: ["criado_por"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          }
        ]
      }
      enderecos: {
        Row: {
          id: string
          empresa_id: string
          cliente_id: string
          tipo: TipoEnderecoEnum
          cep: string | null
          logradouro: string
          numero: string | null
          complemento: string | null
          bairro: string | null
          cidade: string
          estado: string
          principal: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          empresa_id: string
          cliente_id: string
          tipo?: TipoEnderecoEnum
          cep?: string | null
          logradouro: string
          numero?: string | null
          complemento?: string | null
          bairro?: string | null
          cidade: string
          estado: string
          principal?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          tipo?: TipoEnderecoEnum
          cep?: string | null
          logradouro?: string
          numero?: string | null
          complemento?: string | null
          bairro?: string | null
          cidade?: string
          estado?: string
          principal?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "enderecos_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "enderecos_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          }
        ]
      }
      orcamentos: {
        Row: {
          id: string
          empresa_id: string
          criado_por: string
          cliente_id: string
          numero: number
          status: OrcamentoStatus
          subtotal: number
          instalacao: number
          frete: number
          desconto: number
          total: number
          observacoes: string | null
          validade_dias: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          empresa_id: string
          criado_por: string
          cliente_id: string
          numero?: number
          status?: OrcamentoStatus
          subtotal?: number
          instalacao?: number
          frete?: number
          desconto?: number
          total?: number
          observacoes?: string | null
          validade_dias?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          cliente_id?: string
          status?: OrcamentoStatus
          subtotal?: number
          instalacao?: number
          frete?: number
          desconto?: number
          total?: number
          observacoes?: string | null
          validade_dias?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "orcamentos_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamentos_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          }
        ]
      }
      movimentacoes_estoque: {
        Row: {
          id: string
          empresa_id: string
          produto_id: string
          criado_por: string
          tipo: MovimentacaoTipo
          quantidade: number
          observacao: string | null
          created_at: string
        }
        Insert: {
          id?: string
          empresa_id: string
          produto_id: string
          criado_por: string
          tipo: MovimentacaoTipo
          quantidade: number
          observacao?: string | null
          created_at?: string
        }
        Update: Record<string, never>
        Relationships: [
          {
            foreignKeyName: "movimentacoes_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "movimentacoes_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "produtos"
            referencedColumns: ["id"]
          }
        ]
      }
      produtos: {
        Row: {
          id: string
          empresa_id: string
          nome: string
          descricao: string | null
          unidade: string
          estoque_atual: number
          estoque_minimo: number
          valor_custo: number
          valor_venda: number
          ativo: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          empresa_id: string
          nome: string
          descricao?: string | null
          unidade?: string
          estoque_atual?: number
          estoque_minimo?: number
          valor_custo?: number
          valor_venda?: number
          ativo?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          nome?: string
          descricao?: string | null
          unidade?: string
          estoque_minimo?: number
          valor_custo?: number
          valor_venda?: number
          ativo?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "produtos_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          }
        ]
      }
      lancamentos: {
        Row: {
          id: string
          empresa_id: string
          criado_por: string
          tipo: LancamentoTipo
          cliente_id: string | null
          descricao: string
          valor: number
          vencimento: string
          data_pagamento: string | null
          status: LancamentoStatus
          observacoes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          empresa_id: string
          criado_por: string
          tipo: LancamentoTipo
          cliente_id?: string | null
          descricao: string
          valor: number
          vencimento: string
          data_pagamento?: string | null
          status?: LancamentoStatus
          observacoes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          tipo?: LancamentoTipo
          cliente_id?: string | null
          descricao?: string
          valor?: number
          vencimento?: string
          data_pagamento?: string | null
          status?: LancamentoStatus
          observacoes?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lancamentos_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lancamentos_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          }
        ]
      }
      compromissos: {
        Row: {
          id: string
          empresa_id: string
          cliente_id: string
          criado_por: string
          titulo: string
          descricao: string | null
          data_hora: string
          status: CompromissoStatus
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          empresa_id: string
          cliente_id: string
          criado_por: string
          titulo: string
          descricao?: string | null
          data_hora: string
          status?: CompromissoStatus
          created_at?: string
          updated_at?: string
        }
        Update: {
          cliente_id?: string
          titulo?: string
          descricao?: string | null
          data_hora?: string
          status?: CompromissoStatus
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "compromissos_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "compromissos_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          }
        ]
      }
      orcamento_itens: {
        Row: {
          id: string
          empresa_id: string
          orcamento_id: string
          produto_orcamento_id: string | null
          descricao: string
          largura: number | null
          altura: number | null
          area: number | null
          valor_m2: number | null
          quantidade: number
          valor_unitario: number
          total: number
          created_at: string
        }
        Insert: {
          id?: string
          empresa_id: string
          orcamento_id: string
          produto_orcamento_id?: string | null
          descricao: string
          largura?: number | null
          altura?: number | null
          area?: number | null
          valor_m2?: number | null
          quantidade?: number
          valor_unitario?: number
          total?: number
          created_at?: string
        }
        Update: {
          produto_orcamento_id?: string | null
          descricao?: string
          largura?: number | null
          altura?: number | null
          area?: number | null
          valor_m2?: number | null
          quantidade?: number
          valor_unitario?: number
          total?: number
        }
        Relationships: [
          {
            foreignKeyName: "orcamento_itens_orcamento_id_fkey"
            columns: ["orcamento_id"]
            isOneToOne: false
            referencedRelation: "orcamentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orcamento_itens_produto_orcamento_id_fkey"
            columns: ["produto_orcamento_id"]
            isOneToOne: false
            referencedRelation: "produtos_orcamento"
            referencedColumns: ["id"]
          }
        ]
      }
      pendencias: {
        Row: {
          id: string
          empresa_id: string
          tipo: string
          titulo: string
          descricao: string | null
          referencia_id: string | null
          resolvida: boolean
          resolvida_por: string | null
          resolvida_em: string | null
          created_at: string
        }
        Insert: {
          id?: string
          empresa_id: string
          tipo: string
          titulo: string
          descricao?: string | null
          referencia_id?: string | null
          resolvida?: boolean
          resolvida_por?: string | null
          resolvida_em?: string | null
          created_at?: string
        }
        Update: {
          tipo?: string
          titulo?: string
          descricao?: string | null
          referencia_id?: string | null
          resolvida?: boolean
          resolvida_por?: string | null
          resolvida_em?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pendencias_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          }
        ]
      }
      equipes: {
        Row: {
          id: string
          empresa_id: string
          nome: string
          responsavel_id: string | null
          ativo: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          empresa_id: string
          nome: string
          responsavel_id?: string | null
          ativo?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          nome?: string
          responsavel_id?: string | null
          ativo?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "equipes_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "equipes_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          }
        ]
      }
      equipes_membros: {
        Row: {
          id: string
          empresa_id: string
          equipe_id: string
          usuario_id: string
          created_at: string
        }
        Insert: {
          id?: string
          empresa_id: string
          equipe_id: string
          usuario_id: string
          created_at?: string
        }
        Update: Record<string, never>
        Relationships: [
          {
            foreignKeyName: "equipes_membros_equipe_id_fkey"
            columns: ["equipe_id"]
            isOneToOne: false
            referencedRelation: "equipes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "equipes_membros_usuario_id_fkey"
            columns: ["usuario_id"]
            isOneToOne: false
            referencedRelation: "usuarios"
            referencedColumns: ["id"]
          }
        ]
      }
      ordens_servico: {
        Row: {
          id: string
          empresa_id: string
          numero: number
          orcamento_id: string | null
          cliente_id: string
          status: string
          data_instalacao: string | null
          hora_inicio: string | null
          hora_fim: string | null
          equipe_id: string | null
          observacoes: string | null
          concluida_por: string | null
          concluida_em: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          empresa_id: string
          numero?: number
          orcamento_id?: string | null
          cliente_id: string
          status?: string
          data_instalacao?: string | null
          hora_inicio?: string | null
          hora_fim?: string | null
          equipe_id?: string | null
          observacoes?: string | null
          concluida_por?: string | null
          concluida_em?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          status?: string
          data_instalacao?: string | null
          hora_inicio?: string | null
          hora_fim?: string | null
          equipe_id?: string | null
          observacoes?: string | null
          concluida_por?: string | null
          concluida_em?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      ordens_servico_itens: {
        Row: {
          id: string
          ordem_servico_id: string
          descricao: string
          largura: number | null
          altura: number | null
          area: number | null
          quantidade: number
          created_at: string
        }
        Insert: {
          id?: string
          ordem_servico_id: string
          descricao: string
          largura?: number | null
          altura?: number | null
          area?: number | null
          quantidade?: number
          created_at?: string
        }
        Update: {
          descricao?: string
          largura?: number | null
          altura?: number | null
          area?: number | null
          quantidade?: number
        }
        Relationships: []
      }
      ordens_servico_materiais: {
        Row: {
          id: string
          ordem_servico_id: string
          produto_id: string
          quantidade: number
          created_at: string
        }
        Insert: {
          id?: string
          ordem_servico_id: string
          produto_id: string
          quantidade: number
          created_at?: string
        }
        Update: {
          quantidade?: number
        }
        Relationships: []
      }
      produtos_orcamento: {
        Row: {
          id: string
          empresa_id: string
          nome: string
          descricao: string | null
          valor_m2: number
          valor_minimo: number
          ativo: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          empresa_id: string
          nome: string
          descricao?: string | null
          valor_m2?: number
          valor_minimo?: number
          ativo?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          nome?: string
          descricao?: string | null
          valor_m2?: number
          valor_minimo?: number
          ativo?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "produtos_orcamento_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          }
        ]
      }
      pedidos_fabrica: {
        Row: {
          id: string
          empresa_id: string
          numero: number
          ordem_servico_id: string
          fornecedor: string
          status: string
          observacoes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          empresa_id: string
          numero: number
          ordem_servico_id: string
          fornecedor: string
          status?: string
          observacoes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          fornecedor?: string
          status?: string
          observacoes?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pedidos_fabrica_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pedidos_fabrica_ordem_servico_id_fkey"
            columns: ["ordem_servico_id"]
            isOneToOne: false
            referencedRelation: "ordens_servico"
            referencedColumns: ["id"]
          }
        ]
      }
      pedidos_fabrica_itens: {
        Row: {
          id: string
          pedido_id: string
          descricao: string
          largura: number | null
          altura: number | null
          area: number | null
          quantidade: number
          observacoes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          pedido_id: string
          descricao: string
          largura?: number | null
          altura?: number | null
          area?: number | null
          quantidade?: number
          observacoes?: string | null
          created_at?: string
        }
        Update: {
          descricao?: string
          largura?: number | null
          altura?: number | null
          area?: number | null
          quantidade?: number
          observacoes?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pedidos_fabrica_itens_pedido_id_fkey"
            columns: ["pedido_id"]
            isOneToOne: false
            referencedRelation: "pedidos_fabrica"
            referencedColumns: ["id"]
          }
        ]
      }
      usuarios: {
        Row: {
          id: string
          empresa_id: string
          email: string
          nome: string
          cargo: CargoEnum
          ativo: boolean
          tema: string
          ultimo_acesso: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          empresa_id: string
          email: string
          nome: string
          cargo: CargoEnum
          ativo?: boolean
          tema?: string
          ultimo_acesso?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          empresa_id?: string
          email?: string
          nome?: string
          cargo?: CargoEnum
          ativo?: boolean
          tema?: string
          ultimo_acesso?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "usuarios_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas"
            referencedColumns: ["id"]
          }
        ]
      }
      empresa_configuracoes: {
        Row: {
          id: string
          empresa_id: string
          tema: string
          prefixo_orcamento: string
          prefixo_os: string
          prefixo_pedido: string
          notif_os_atrasadas: boolean
          notif_materiais_pendentes: boolean
          notif_contas_vencendo: boolean
          notif_compromissos_dia: boolean
          cor_primaria: string
          favicon_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          empresa_id: string
          tema?: string
          prefixo_orcamento?: string
          prefixo_os?: string
          prefixo_pedido?: string
          notif_os_atrasadas?: boolean
          notif_materiais_pendentes?: boolean
          notif_contas_vencendo?: boolean
          notif_compromissos_dia?: boolean
          cor_primaria?: string
          favicon_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          tema?: string
          prefixo_orcamento?: string
          prefixo_os?: string
          prefixo_pedido?: string
          notif_os_atrasadas?: boolean
          notif_materiais_pendentes?: boolean
          notif_contas_vencendo?: boolean
          notif_compromissos_dia?: boolean
          cor_primaria?: string
          favicon_url?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      auditoria: {
        Row: {
          id: string
          empresa_id: string
          usuario_id: string | null
          entidade: string
          entidade_id: string | null
          acao: string
          descricao: string | null
          created_at: string
        }
        Insert: {
          id?: string
          empresa_id: string
          usuario_id?: string | null
          entidade: string
          entidade_id?: string | null
          acao: string
          descricao?: string | null
          created_at?: string
        }
        Update: Record<string, never>
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: {
      auth_empresa_id: {
        Args: Record<string, never>
        Returns: string
      }
      auth_cargo: {
        Args: Record<string, never>
        Returns: CargoEnum
      }
      handle_new_user: {
        Args: Record<string, never>
        Returns: undefined
      }
      next_pedido_fabrica_numero: {
        Args: { p_empresa_id: string }
        Returns: number
      }
      verificar_conflito_equipe: {
        Args: {
          p_equipe_id: string
          p_data: string
          p_inicio: string
          p_fim: string
          p_os_id?: string
        }
        Returns: Array<{ os_id: string; numero: number; hora_inicio: string; hora_fim: string }>
      }
      concluir_os: {
        Args: { p_os_id: string; p_user_id: string }
        Returns: undefined
      }
    }
    Enums: {
      cargo_enum: CargoEnum  // administrador | gestor | gerente | vendedor | montador | operacional | estoquista | financeiro
      plano_enum: PlanoEnum
      orcamento_status_enum: OrcamentoStatusEnum
      ordem_servico_status_enum: OrdemServicoStatusEnum
      tipo_evento_enum: TipoEventoEnum
      status_evento_enum: StatusEventoEnum
      tipo_endereco_enum: TipoEnderecoEnum
      financeiro_tipo_enum: FinanceiroTipoEnum
      financeiro_categoria_enum: FinanceiroCategoriaEnum
    }
  }
}

// ── Convenience row types ─────────────────────────────────────────────────────

export type EmpresaRow = Database['public']['Tables']['empresas']['Row']
export type UsuarioRow = Database['public']['Tables']['usuarios']['Row']
export type ClienteRow = Database['public']['Tables']['clientes']['Row']
export type EnderecoRow = Database['public']['Tables']['enderecos']['Row']
export type OrcamentoRow = Database['public']['Tables']['orcamentos']['Row']
export type OrcamentoItemRow = Database['public']['Tables']['orcamento_itens']['Row']
export type CompromissoRow  = Database['public']['Tables']['compromissos']['Row']
export type LancamentoRow       = Database['public']['Tables']['lancamentos']['Row']
export type ProdutoRow              = Database['public']['Tables']['produtos']['Row']
export type MovimentacaoRow         = Database['public']['Tables']['movimentacoes_estoque']['Row']
export type ProdutoOrcamentoRow     = Database['public']['Tables']['produtos_orcamento']['Row']
export type OrdemServicoRow         = Database['public']['Tables']['ordens_servico']['Row']
export type OrdemServicoItemRow     = Database['public']['Tables']['ordens_servico_itens']['Row']
export type OrdemServicoMaterialRow = Database['public']['Tables']['ordens_servico_materiais']['Row']
export type EquipeRow               = Database['public']['Tables']['equipes']['Row']
export type EquipeMembroRow         = Database['public']['Tables']['equipes_membros']['Row']
export type PendenciaRow            = Database['public']['Tables']['pendencias']['Row']
export type PedidoFabricaRow            = Database['public']['Tables']['pedidos_fabrica']['Row']
export type EmpresaConfiguracoesRow     = Database['public']['Tables']['empresa_configuracoes']['Row']
export type AuditoriaRow                = Database['public']['Tables']['auditoria']['Row']
export type PedidoFabricaItemRow    = Database['public']['Tables']['pedidos_fabrica_itens']['Row']
