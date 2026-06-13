import type { CargoEnum } from '@/types/supabase'

export const ALL_CARGOS: CargoEnum[] = [
  'administrador',
  'gestor',
  'gerente',
  'vendedor',
  'montador',
  'operacional',
  'estoquista',
  'financeiro',
]

// Route prefix → cargos that have access
export const ROUTE_PERMISSIONS: Record<string, CargoEnum[]> = {
  '/dashboard':       ALL_CARGOS,
  '/clientes':        ['administrador', 'gestor', 'gerente', 'vendedor'],
  '/orcamentos':      ['administrador', 'gestor', 'gerente', 'vendedor'],
  '/os':              ['administrador', 'gestor', 'gerente', 'montador', 'operacional'],
  '/agenda':          ['administrador', 'gestor', 'gerente', 'montador', 'operacional'],
  '/pendencias':      ['administrador', 'gestor', 'gerente', 'montador', 'operacional', 'estoquista', 'vendedor'],
  '/pedidos-fabrica': ['administrador', 'gestor', 'gerente', 'estoquista'],
  '/financeiro':      ['administrador', 'gestor', 'financeiro'],
  '/estoque':         ['administrador', 'gestor', 'gerente', 'estoquista'],
  '/ponto':           ALL_CARGOS,
  '/configuracoes':   ['administrador'],
}

export function temPermissao(cargo: CargoEnum, pathname: string): boolean {
  const entry = Object.entries(ROUTE_PERMISSIONS).find(([prefix]) =>
    pathname.startsWith(prefix)
  )
  if (!entry) return true  // unknown route: allow
  return entry[1].includes(cargo)
}

export const CARGO_LABEL: Record<CargoEnum, string> = {
  administrador: 'Administrador',
  gestor:        'Gestor',
  gerente:       'Gerente',
  vendedor:      'Vendedor',
  montador:      'Montador',
  operacional:   'Operacional',
  estoquista:    'Estoquista',
  financeiro:    'Financeiro',
}

// Cargos shown in the invite / edit form (primary set)
export const CARGOS_DISPONIVEIS: CargoEnum[] = [
  'administrador',
  'gerente',
  'financeiro',
  'operacional',
  'vendedor',
  'gestor',
  'montador',
  'estoquista',
]
