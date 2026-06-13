import { Construction } from 'lucide-react'

interface EmDesenvolvimentoProps {
  title: string
  description: string
  items?: string[]
}

export function EmDesenvolvimento({ title, description, items }: EmDesenvolvimentoProps) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
        <p className="text-sm text-gray-600 mt-1">{description}</p>
      </div>

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-8 text-center max-w-lg">
        <Construction size={40} className="mx-auto mb-4 text-amber-500" strokeWidth={1.5} />
        <h2 className="text-base font-semibold text-amber-900 mb-1">Em desenvolvimento</h2>
        <p className="text-sm text-amber-700">
          Esta seção está sendo preparada e estará disponível em breve.
        </p>
      </div>

      {items && items.length > 0 && (
        <div className="rounded-xl border border-gray-200 bg-white p-6 max-w-lg">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">
            Funcionalidades previstas
          </h3>
          <ul className="space-y-2">
            {items.map((item) => (
              <li key={item} className="flex items-center gap-2 text-sm text-gray-600">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400 shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
