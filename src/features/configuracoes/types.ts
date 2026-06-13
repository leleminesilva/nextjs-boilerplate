export interface ConfiguracaoSubItem {
  label: string
  href: string
  description: string
  icon: string
}

export const CONFIG_SUB_ITEMS: ConfiguracaoSubItem[] = [
  {
    label: 'Empresa',
    href: '/configuracoes/empresa',
    description: 'Dados cadastrais, logo e informações da empresa.',
    icon: 'Building2',
  },
  {
    label: 'Usuários',
    href: '/configuracoes/usuarios',
    description: 'Gerenciar usuários, senhas e status de acesso.',
    icon: 'Users',
  },
  {
    label: 'Permissões',
    href: '/configuracoes/permissoes',
    description: 'Controle de acesso por cargo e funcionalidade.',
    icon: 'ShieldCheck',
  },
  {
    label: 'Aparência',
    href: '/configuracoes/aparencia',
    description: 'Tema, cores e preferências visuais do sistema.',
    icon: 'Palette',
  },
  {
    label: 'Equipes',
    href: '/configuracoes/equipes',
    description: 'Gerenciar equipes de instalação e montagem.',
    icon: 'UsersRound',
  },
  {
    label: 'Jornada',
    href: '/configuracoes/jornada',
    description: 'Horários de trabalho por dia da semana e cálculo de horas.',
    icon: 'CalendarClock',
  },
  {
    label: 'Numeração',
    href: '/configuracoes/numeracao',
    description: 'Sequências numéricas de orçamentos, OS e pedidos.',
    icon: 'Hash',
  },
  {
    label: 'Notificações',
    href: '/configuracoes/notificacoes',
    description: 'Regras de alertas e canais de notificação.',
    icon: 'Bell',
  },
  {
    label: 'Auditoria',
    href: '/configuracoes/auditoria',
    description: 'Histórico de ações e log de alterações do sistema.',
    icon: 'ScrollText',
  },
]
