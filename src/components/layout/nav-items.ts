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
    icon: 'CalendarDays',
    cargos: ['administrador', 'gestor', 'vendedor', 'montador'],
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
    label: 'Configurações',
    href: '/configuracoes',
    icon: 'Settings',
    cargos: ['administrador'],
  },
]
