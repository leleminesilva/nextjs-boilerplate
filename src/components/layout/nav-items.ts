import type { CargoEnum } from '@/types/supabase'

export interface NavItem {
  label: string
  href: string
  icon: string
  cargos: CargoEnum[]
}

const ALL_CARGOS: CargoEnum[] = [
  'administrador',
  'gestor',
  'vendedor',
  'montador',
  'estoquista',
  'financeiro',
]

export const NAV_ITEMS: NavItem[] = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: 'LayoutDashboard',
    cargos: ALL_CARGOS,
  },
  {
    label: 'Clientes',
    href: '/clientes',
    icon: 'Users',
    cargos: ['administrador', 'gestor', 'vendedor'],
  },
  {
    label: 'Orçamentos',
    href: '/orcamentos',
    icon: 'FileText',
    cargos: ['administrador', 'gestor', 'vendedor'],
  },
  {
    label: 'Ordens de Serviço',
    href: '/os',
    icon: 'ClipboardList',
    cargos: ['administrador', 'gestor', 'montador'],
  },
  {
    label: 'Agenda',
    href: '/agenda',
    icon: 'Calendar',
    cargos: ['administrador', 'gestor', 'montador'],
  },
  {
    label: 'Pendências',
    href: '/pendencias',
    icon: 'Bell',
    cargos: ['administrador', 'gestor', 'montador', 'estoquista', 'vendedor'],
  },
  {
    label: 'Pedidos Fábrica',
    href: '/pedidos-fabrica',
    icon: 'Factory',
    cargos: ['administrador', 'gestor', 'estoquista'],
  },
  {
    label: 'Financeiro',
    href: '/financeiro',
    icon: 'CircleDollarSign',
    cargos: ['administrador', 'gestor', 'financeiro'],
  },
  {
    label: 'Estoque',
    href: '/estoque',
    icon: 'Package',
    cargos: ['administrador', 'gestor', 'estoquista'],
  },
  {
    label: 'Ponto',
    href: '/ponto',
    icon: 'Timer',
    cargos: ALL_CARGOS,
  },
  {
    label: 'Configurações',
    href: '/configuracoes',
    icon: 'Settings',
    cargos: ['administrador'],
  },
]
