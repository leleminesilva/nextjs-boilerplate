'use client'

import { LayoutDashboard, Users, Settings, Bell } from 'lucide-react'

export function AparenciaPreview() {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 space-y-4">
      <h2 className="text-sm font-semibold text-gray-900">Pré-visualização</h2>
      <p className="text-xs text-gray-500">Reflete o tema e cor selecionados em tempo real.</p>

      {/* Mini sidebar + content mockup */}
      <div className="rounded-lg border border-gray-200 overflow-hidden flex" style={{ height: 200 }}>
        {/* Sidebar mock */}
        <div className="w-32 bg-white border-r border-gray-200 flex flex-col p-2 gap-0.5 shrink-0">
          <div className="px-2 py-1.5 mb-1">
            <div className="text-xs font-bold text-gray-900 truncate">CRM Demarch</div>
          </div>
          {[
            { icon: LayoutDashboard, label: 'Dashboard', active: true },
            { icon: Users, label: 'Clientes', active: false },
            { icon: Bell, label: 'Pendências', active: false },
            { icon: Settings, label: 'Config.', active: false },
          ].map(({ icon: Icon, label, active }) => (
            <div
              key={label}
              className={`flex items-center gap-1.5 px-2 py-1 rounded text-xs transition-colors ${
                active ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-600'
              }`}
            >
              <Icon size={11} />
              {label}
            </div>
          ))}
        </div>

        {/* Content mock */}
        <div className="flex-1 bg-gray-50 p-3 flex flex-col gap-2">
          <div className="flex gap-2">
            {['Clientes', 'Receita', 'OS Abertas'].map((k) => (
              <div key={k} className="flex-1 rounded-lg bg-white border border-gray-200 p-2">
                <div className="text-xs text-gray-500">{k}</div>
                <div className="text-sm font-bold text-gray-900 mt-0.5">—</div>
              </div>
            ))}
          </div>
          <div className="flex-1 rounded-lg bg-white border border-gray-200 p-2">
            <div className="h-1.5 w-16 rounded bg-gray-200 mb-1.5" />
            <div className="space-y-1">
              {[1,2,3].map((i) => (
                <div key={i} className="h-1 w-full rounded bg-gray-100" />
              ))}
            </div>
          </div>
          <button className="rounded bg-blue-600 px-3 py-1 text-xs font-semibold text-white self-start">
            Novo registro
          </button>
        </div>
      </div>
    </div>
  )
}
