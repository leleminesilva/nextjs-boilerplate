import type { StatusOS } from '../types'
import { STATUS_OS_LABEL, STATUS_OS_COLOR } from '../types'

interface Props {
  status: StatusOS
  size?: 'sm' | 'md'
}

export function OSStatusBadge({ status, size = 'md' }: Props) {
  const px = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs'
  return (
    <span className={`inline-flex items-center rounded-full font-medium ${px} ${STATUS_OS_COLOR[status]}`}>
      {STATUS_OS_LABEL[status]}
    </span>
  )
}
