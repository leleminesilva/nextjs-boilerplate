'use client'

import { useEffect, useRef } from 'react'
import 'leaflet/dist/leaflet.css'
import type { ColaboradorStatus, StatusColaborador } from '../services/dashboard.service'

type ColabPoint = Pick<
  ColaboradorStatus,
  'id' | 'nome' | 'cargo' | 'status' | 'latitude' | 'longitude' | 'localUltimoRegistro' | 'ultimoRegistroEm'
>

interface Props {
  colaboradores: ColabPoint[]
}

const STATUS_COLOR: Record<StatusColaborador, string> = {
  trabalhando:  '#10B981',
  retornando:   '#3B82F6',
  em_almoco:    '#F59E0B',
  almoco_longo: '#F97316',
  encerrado:    '#9CA3AF',
  ausente:      '#6B7280',
  atrasado:     '#EF4444',
  folga:        '#D1D5DB',
}

const STATUS_LABEL: Record<StatusColaborador, string> = {
  trabalhando:  'Trabalhando',
  retornando:   'Retornou do almoço',
  em_almoco:    'Em almoço',
  almoco_longo: 'Almoço longo',
  encerrado:    'Encerrado',
  ausente:      'Ausente',
  atrasado:     'Atrasado',
  folga:        'Folga',
}

function fmtHora(iso: string | null): string {
  if (!iso) return '--:--'
  return new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(new Date(iso))
}

export default function MapaLeaflet({ colaboradores }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<import('leaflet').Map | null>(null)

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return

    let isMounted = true
    let mapInstance: import('leaflet').Map | null = null

    import('leaflet').then((L) => {
      if (!isMounted || !containerRef.current) return

      // Centro padrão: Brasil
      const comLoc = colaboradores.filter((c) => c.latitude && c.longitude)
      const center: [number, number] = comLoc.length > 0
        ? [
            comLoc.reduce((s, c) => s + c.latitude!, 0) / comLoc.length,
            comLoc.reduce((s, c) => s + c.longitude!, 0) / comLoc.length,
          ]
        : [-23.5489, -46.6388]

      mapInstance = L.map(containerRef.current, { zoomControl: true }).setView(center, comLoc.length > 0 ? 13 : 5)
      mapRef.current = mapInstance

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(mapInstance)

      for (const c of comLoc) {
        const color = STATUS_COLOR[c.status]
        const icon = L.divIcon({
          className: '',
          html: `<div style="width:14px;height:14px;border-radius:50%;background:${color};border:2px solid white;box-shadow:0 1px 4px rgba(0,0,0,0.4);cursor:pointer" title="${c.nome}"></div>`,
          iconSize: [14, 14],
          iconAnchor: [7, 7],
          popupAnchor: [0, -8],
        })

        const popup = `
          <div style="min-width:160px;font-family:system-ui;font-size:13px">
            <p style="font-weight:700;margin:0 0 4px">${c.nome}</p>
            <p style="color:#6B7280;margin:0 0 6px;font-size:11px">${c.cargo}</p>
            <span style="display:inline-block;background:${color}20;color:${color};border-radius:12px;padding:2px 8px;font-size:11px;font-weight:600">
              ${STATUS_LABEL[c.status]}
            </span>
            ${c.localUltimoRegistro ? `<p style="margin:6px 0 0;font-size:11px;color:#374151">${c.localUltimoRegistro}</p>` : ''}
            ${c.ultimoRegistroEm ? `<p style="margin:3px 0 0;font-size:10px;color:#9CA3AF">Último: ${fmtHora(c.ultimoRegistroEm)}</p>` : ''}
          </div>
        `

        L.marker([c.latitude!, c.longitude!], { icon })
          .bindPopup(popup, { maxWidth: 220 })
          .addTo(mapInstance)
      }

      // Ajustar bounds se houver marcadores
      if (comLoc.length > 1) {
        const bounds = L.latLngBounds(comLoc.map((c) => [c.latitude!, c.longitude!]))
        mapInstance.fitBounds(bounds, { padding: [40, 40] })
      }
    })

    return () => {
      isMounted = false
      mapInstance?.remove()
      mapRef.current = null
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (colaboradores.filter((c) => c.latitude && c.longitude).length === 0) {
    return (
      <div className="h-80 rounded-xl border border-gray-200 bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-sm font-medium text-gray-500">Nenhuma localização disponível</p>
          <p className="text-xs text-gray-400 mt-1">Os funcionários precisam compartilhar localização ao registrar o ponto</p>
        </div>
      </div>
    )
  }

  return <div ref={containerRef} className="h-80 rounded-xl border border-gray-200 overflow-hidden z-0" />
}
