import Link from 'next/link'
import type { LucideIcon } from 'lucide-react'

interface StatCardProps {
  label: string
  value: string | number
  description?: string
  icon: LucideIcon
  iconBg: string
  iconColor: string
  valueColor?: string
  cardBg?: string
  borderColor?: string
  compact?: boolean
  href?: string
}

export function StatCard({
  label,
  value,
  description,
  icon: Icon,
  iconBg,
  iconColor,
  valueColor = 'text-gray-900',
  cardBg = 'bg-white',
  borderColor = 'border-gray-200',
  compact = false,
  href,
}: StatCardProps) {
  const card = (
    <div className={`rounded-xl border ${borderColor} ${cardBg} p-5`}>
      <div className="flex items-center gap-3 mb-2">
        <div className={`p-2 rounded-lg ${iconBg}`}>
          <Icon size={18} className={iconColor} />
        </div>
        <p className="text-sm font-medium text-gray-600">{label}</p>
      </div>
      <p className={`font-bold ${compact ? 'text-2xl' : 'text-3xl'} ${valueColor}`}>{value}</p>
      {description && (
        <p className="text-xs text-gray-400 mt-1">{description}</p>
      )}
    </div>
  )

  if (href) {
    return (
      <Link href={href} className="block hover:opacity-90 transition-opacity">
        {card}
      </Link>
    )
  }

  return card
}

export function StatCardSkeleton({ count = 3 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-xl border border-gray-200 bg-white p-5 animate-pulse">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 rounded-lg bg-gray-200" />
            <div className="h-4 w-28 rounded bg-gray-200" />
          </div>
          <div className="h-9 w-24 rounded bg-gray-200 mb-2" />
          <div className="h-3 w-16 rounded bg-gray-100" />
        </div>
      ))}
    </>
  )
}
