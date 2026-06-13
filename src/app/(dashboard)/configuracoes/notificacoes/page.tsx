import { EmDesenvolvimento } from '@/features/configuracoes/components/EmDesenvolvimento'

export default function NotificacoesPage() {
  return (
    <EmDesenvolvimento
      title="Notificações"
      description="Regras de alertas e canais de notificação."
      items={[
        'Alertas de orçamento vencendo',
        'Notificações de OS agendada',
        'Alertas de estoque mínimo',
        'Notificações de pendências em aberto',
        'Configuração de canais (e-mail, push)',
      ]}
    />
  )
}
