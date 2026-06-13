import * as XLSX from 'xlsx'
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
  gerarResumoEquipe,
  fmtMin,
  fmtMinSaldo,
} from '@/features/ponto/utils/relatorio.utils'
import type { PontoComUsuario, JornadaDia } from '@/features/ponto/types'

export const dynamic = 'force-dynamic'

function fmtHoraXLSX(iso: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

const DIA: Record<number, string> = {
  0: 'Dom', 1: 'Seg', 2: 'Ter', 3: 'Qua', 4: 'Qui', 5: 'Sex', 6: 'Sáb',
}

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
  const de         = searchParams.get('de') ?? ''
  const ate        = searchParams.get('ate') ?? ''
  const usuario_id = searchParams.get('usuario_id') ?? ''
  const view       = searchParams.get('view') ?? 'gerencial'

  if (!de || !ate) return new Response('Informe de e ate.', { status: 400 })

  const [empresa, usuarios, pontos, adicionais, jornada] = await Promise.all([
    getEmpresaDoUsuario(),
    getUsuariosDaEmpresa(),
    getPontosRelatorio({ de, ate, usuario_id: usuario_id || undefined }),
    getRegistrosAdicionaisEquipe(de, ate),
    getJornada(),
  ])

  const jornadaMap = new Map<number, JornadaDia>()
  for (const j of jornada) jornadaMap.set(j.dia_semana, j)
  const dias = getDiasNoPeriodo(de, ate)

  const wb = XLSX.utils.book_new()
  let nomeArquivo = `relatorio_${de}_${ate}.xlsx`

  // ── Aba de informações ────────────────────────────────────────────────────
  const wsInfo = XLSX.utils.aoa_to_sheet([
    ['Empresa', empresa?.nome ?? ''],
    ['Período', `${de} a ${ate}`],
    ['Gerado em', new Date().toLocaleString('pt-BR')],
    ['Tipo', view === 'espelho' ? 'Espelho de Ponto' : 'Relatório Gerencial'],
    ...(usuario_id ? [['Funcionário', usuarios.find((u) => u.id === usuario_id)?.nome ?? '']] : []),
  ])
  XLSX.utils.book_append_sheet(wb, wsInfo, 'Informações')

  if (view === 'espelho' && usuario_id) {
    // ── Espelho individual ────────────────────────────────────────────────
    const usuario = usuarios.find((u) => u.id === usuario_id)
    if (!usuario) return new Response('Funcionário não encontrado', { status: 404 })

    const pontosPorData = new Map<string, PontoComUsuario>()
    for (const p of pontos as PontoComUsuario[]) pontosPorData.set(p.data, p)

    const linhas = gerarEspelho(dias, pontosPorData, jornadaMap)
    const resumo = gerarResumo(linhas, adicionais.filter((a) => a.usuario_id === usuario_id).length)

    const header = [
      'Data', 'Dia', 'Entrada', 'Saída Almoço', 'Retorno Almoço', 'Saída',
      'Horas Trabalhadas', 'Horas Extras', 'Atraso', 'Saldo do Dia', 'Observação',
    ]

    const rows = linhas.map((l) => [
      l.data,
      DIA[l.diaSemana] ?? '',
      fmtHoraXLSX(l.entrada),
      fmtHoraXLSX(l.saidaAlmoco),
      fmtHoraXLSX(l.retornoAlmoco),
      fmtHoraXLSX(l.saida),
      l.presente ? fmtMin(l.horasTrabalhadasMin) : (l.fimDeSemana ? 'FDS' : l.diaUtil ? 'FALTA' : ''),
      l.extrasMin > 0 ? fmtMin(l.extrasMin) : '',
      l.atrasoMin > 0 ? fmtMin(l.atrasoMin) : '',
      (l.presente || l.diaUtil) ? fmtMinSaldo(l.saldoMin) : '',
      l.observacao ?? '',
    ])

    // Linha de resumo
    const resumoRows = [
      [],
      ['RESUMO DO PERÍODO'],
      ['Dias úteis', resumo.diasUteis],
      ['Dias trabalhados', resumo.diasTrabalhados],
      ['Faltas', resumo.diasFalta],
      ['Horas previstas', fmtMin(resumo.horasPrevistasMin)],
      ['Horas trabalhadas', fmtMin(resumo.horasTrabalhadasMin)],
      ['Horas extras', fmtMin(resumo.extrasMin)],
      ['Déficit', fmtMin(resumo.deficitMin)],
      ['Banco de horas', fmtMinSaldo(resumo.bancoMin)],
      ['Nº atrasos', resumo.numAtrasos],
      ['Tempo total de atrasos', fmtMin(resumo.totalAtrasoMin)],
      ['Saídas antecipadas', resumo.numSaidasAntecipadas],
    ]

    const wsData = [header, ...rows, ...resumoRows]
    const wsEspelho = XLSX.utils.aoa_to_sheet(wsData)
    wsEspelho['!cols'] = [
      { wch: 12 }, { wch: 6 }, { wch: 10 }, { wch: 12 }, { wch: 14 }, { wch: 10 },
      { wch: 16 }, { wch: 13 }, { wch: 10 }, { wch: 12 }, { wch: 35 },
    ]
    XLSX.utils.book_append_sheet(wb, wsEspelho, 'Espelho de Ponto')

    nomeArquivo = `espelho_${usuario.nome.replace(/\s+/g, '_')}_${de}_${ate}.xlsx`
  } else {
    // ── Relatório gerencial ───────────────────────────────────────────────
    const resumoEquipe = gerarResumoEquipe(usuarios, pontos as PontoComUsuario[], adicionais, jornadaMap, dias)

    const header = [
      'Funcionário', 'Cargo', 'Dias Trabalhados',
      'Horas Previstas', 'Horas Trabalhadas', 'Horas Extras', 'Déficit',
      'Nº Atrasos', 'Tempo Atraso', 'Saídas Antecipadas', 'Banco de Horas', 'Ocorrências',
    ]

    const rows = resumoEquipe.map((r) => [
      r.nome,
      r.cargo,
      r.diasTrabalhados,
      fmtMin(r.horasPrevistasMin),
      fmtMin(r.horasTrabalhadasMin),
      fmtMin(r.extrasMin),
      fmtMin(r.deficitMin),
      r.numAtrasos,
      fmtMin(r.totalAtrasoMin),
      r.numSaidasAntecipadas,
      fmtMinSaldo(r.bancoMin),
      r.ocorrencias,
    ])

    const totalRow = [
      'TOTAL', '',
      resumoEquipe.reduce((a, r) => a + r.diasTrabalhados, 0),
      fmtMin(resumoEquipe.reduce((a, r) => a + r.horasPrevistasMin, 0)),
      fmtMin(resumoEquipe.reduce((a, r) => a + r.horasTrabalhadasMin, 0)),
      fmtMin(resumoEquipe.reduce((a, r) => a + r.extrasMin, 0)),
      fmtMin(resumoEquipe.reduce((a, r) => a + r.deficitMin, 0)),
      resumoEquipe.reduce((a, r) => a + r.numAtrasos, 0),
      fmtMin(resumoEquipe.reduce((a, r) => a + r.totalAtrasoMin, 0)),
      resumoEquipe.reduce((a, r) => a + r.numSaidasAntecipadas, 0),
      fmtMinSaldo(resumoEquipe.reduce((a, r) => a + r.bancoMin, 0)),
      resumoEquipe.reduce((a, r) => a + r.ocorrencias, 0),
    ]

    const wsGerencial = XLSX.utils.aoa_to_sheet([header, ...rows, [], totalRow])
    wsGerencial['!cols'] = [
      { wch: 24 }, { wch: 16 }, { wch: 16 }, { wch: 16 }, { wch: 17 }, { wch: 14 },
      { wch: 10 }, { wch: 10 }, { wch: 13 }, { wch: 18 }, { wch: 14 }, { wch: 13 },
    ]
    XLSX.utils.book_append_sheet(wb, wsGerencial, 'Relatório Gerencial')

    nomeArquivo = `gerencial_${de}_${ate}.xlsx`
  }

  const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })

  return new Response(buffer, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="${nomeArquivo}"`,
      'Cache-Control': 'no-store',
    },
  })
}
