import React from 'react'
import { renderToBuffer } from '@react-pdf/renderer'
import { createClient } from '@/lib/supabase/server'
import {
  getPontosRelatorio,
  getUsuariosDaEmpresa,
  getRegistrosAdicionaisEquipe,
  getEmpresaDoUsuario,
} from '@/features/ponto/services/ponto.service'
import { getJornada } from '@/features/ponto/services/jornada.service'
import {
  getDiasNoPeriodo,
  gerarEspelho,
  gerarResumo,
} from '@/features/ponto/utils/relatorio.utils'
import type { PontoComUsuario, JornadaDia } from '@/features/ponto/types'
import { EspelhoPDF } from '@/features/ponto/pdf/EspelhoPDF'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return new Response('Não autorizado', { status: 401 })

  const { data: perfil } = await supabase
    .from('usuarios')
    .select('cargo')
    .eq('id', user.id)
    .single()

  if (!perfil || !['administrador', 'gestor'].includes(perfil.cargo)) {
    return new Response('Sem permissão', { status: 403 })
  }

  const { searchParams } = new URL(request.url)
  const de          = searchParams.get('de') ?? ''
  const ate         = searchParams.get('ate') ?? ''
  const usuario_id  = searchParams.get('usuario_id') ?? ''

  if (!de || !ate || !usuario_id) {
    return new Response('Parâmetros inválidos. Informe de, ate e usuario_id.', { status: 400 })
  }

  const [empresa, usuarios, pontos, adicionais, jornada] = await Promise.all([
    getEmpresaDoUsuario(),
    getUsuariosDaEmpresa(),
    getPontosRelatorio({ de, ate, usuario_id }),
    getRegistrosAdicionaisEquipe(de, ate),
    getJornada(),
  ])

  const usuario = usuarios.find((u) => u.id === usuario_id)
  if (!usuario) return new Response('Funcionário não encontrado', { status: 404 })

  const jornadaMap = new Map<number, JornadaDia>()
  for (const j of jornada) jornadaMap.set(j.dia_semana, j)

  const dias = getDiasNoPeriodo(de, ate)
  const pontosPorData = new Map<string, PontoComUsuario>()
  for (const p of pontos) pontosPorData.set(p.data, p as PontoComUsuario)

  const linhas = gerarEspelho(dias, pontosPorData, jornadaMap)
  const adicionaisUsuario = adicionais.filter((a) => a.usuario_id === usuario_id).length
  const resumo = gerarResumo(linhas, adicionaisUsuario)

  const ocorrencias = (pontos as PontoComUsuario[]).filter(
    (p) => p.status_ocorrencia !== 'nenhuma'
  )

  const meses = [
    'Janeiro','Fevereiro','Março','Abril','Maio','Junho',
    'Julho','Agosto','Setembro','Outubro','Novembro','Dezembro',
  ]
  const [dy, dm] = de.split('-')
  const [ay, am] = ate.split('-')
  const periodo = dy === ay && dm === am
    ? `${meses[Number(dm) - 1]}/${dy}`
    : `${de.split('-').reverse().slice(0,2).join('/')} a ${ate.split('-').reverse().slice(0,2).join('/')}`

  const pdf = await renderToBuffer(
    <EspelhoPDF
      empresaNome={empresa?.nome ?? 'Empresa'}
      usuario={{ nome: usuario.nome, cargo: usuario.cargo }}
      periodo={periodo}
      de={de}
      ate={ate}
      linhas={linhas}
      resumo={resumo}
      ocorrencias={ocorrencias}
    />
  )

  const nomeArquivo = `espelho_${usuario.nome.replace(/\s+/g, '_')}_${de}_${ate}.pdf`

  return new Response(new Uint8Array(pdf), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${nomeArquivo}"`,
      'Cache-Control': 'no-store',
    },
  })
}
