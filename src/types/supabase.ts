// Auto-regenerate after schema changes:
// npx supabase gen types typescript --project-id hvrztiyborlfaigjimos > src/types/supabase.ts

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type TipoClienteEnum = 'pessoa_fisica' | 'pessoa_juridica'

export type OrcamentoStatus = 'rascunho' | 'enviado' | 'aprovado' | 'rejeitado' | 'cancelado'

export type CompromissoStatus = 'agendado' | 'concluido' | 'cancelado'

// ── Enums (mirrors 000_create_enums.sql) ─────────────────────────────────────

export type CargoEnum =
  | 'administrador'
  | 'gestor'
  | 'vendedor'
  | 'montador'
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
          desconto: number
          total: number
          observacoes: string | null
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
          desconto?: number
          total?: number
          observacoes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          cliente_id?: string
          status?: OrcamentoStatus
          subtotal?: number
          desconto?: number
          total?: number
          observacoes?: string | null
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
          descricao: string
          quantidade: number
          valor_unitario: number
          total: number
          created_at: string
        }
        Insert: {
          id?: string
          empresa_id: string
          orcamento_id: string
          descricao: string
          quantidade?: number
          valor_unitario?: number
          total?: number
          created_at?: string
        }
        Update: {
          descricao?: string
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
          created_at?: string
          updated_at?: string
        }
        Update: {
          empresa_id?: string
          email?: string
          nome?: string
          cargo?: CargoEnum
          ativo?: boolean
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
    }
    Enums: {
      cargo_enum: CargoEnum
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
export type CompromissoRow = Database['public']['Tables']['compromissos']['Row']
