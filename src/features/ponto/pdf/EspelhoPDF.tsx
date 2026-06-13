import React from 'react'
import {
  Document, Page, View, Text, StyleSheet,
} from '@react-pdf/renderer'
import type { EspelhoLinha, PeriodoResumo } from '../utils/relatorio.utils'
import type { PontoComUsuario } from '../types'

// ── Helpers internos ──────────────────────────────────────────────────────────

function fmtHoraTS(iso: string | null): string {
  if (!iso) return '—'
  const d = new Date(iso)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

function fmtMin(min: number): string {
  if (min <= 0) return '—'
  const h = Math.floor(min / 60)
  const m = min % 60
  return `${String(h).padStart(2, '0')}h${String(m).padStart(2, '0')}`
}

function fmtMinSaldo(min: number): string {
  const abs = Math.abs(min)
  const h = Math.floor(abs / 60)
  const m = abs % 60
  const str = `${String(h).padStart(2, '0')}h${String(m).padStart(2, '0')}`
  return min >= 0 ? `+${str}` : `-${str}`
}

const DIA_ABREV: Record<number, string> = {
  0: 'Dom', 1: 'Seg', 2: 'Ter', 3: 'Qua', 4: 'Qui', 5: 'Sex', 6: 'Sáb',
}

function fmtDataPDF(dataISO: string): string {
  const [, m, d] = dataISO.split('-')
  return `${d}/${m}`
}

// ── Cores ─────────────────────────────────────────────────────────────────────

const BLUE   = '#1D4ED8'
const GRAY   = '#6B7280'
const LGRAY  = '#F3F4F6'
const DGRAY  = '#111827'
const RED    = '#DC2626'
const GREEN  = '#16A34A'
const AMBER  = '#D97706'
const WHITE  = '#FFFFFF'

// ── Estilos ───────────────────────────────────────────────────────────────────

const S = StyleSheet.create({
  page: {
    fontFamily: 'Helvetica',
    fontSize: 8,
    padding: 28,
    backgroundColor: WHITE,
    color: DGRAY,
  },

  // Header
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 },
  headerLeft: { flexDirection: 'column' },
  empresaNome: { fontSize: 14, fontFamily: 'Helvetica-Bold', color: BLUE, marginBottom: 2 },
  headerTitulo: { fontSize: 9, color: GRAY },
  headerRight: { flexDirection: 'column', alignItems: 'flex-end' },
  headerPeriodo: { fontSize: 8, color: GRAY, marginBottom: 2 },
  headerGerado: { fontSize: 7, color: '#9CA3AF' },

  divider: { borderBottomWidth: 1, borderBottomColor: '#E5E7EB', marginVertical: 10 },
  dividerBlue: { borderBottomWidth: 2, borderBottomColor: BLUE, marginBottom: 10 },

  // Funcionário info
  infoBox: { flexDirection: 'row', backgroundColor: LGRAY, borderRadius: 4, padding: 10, marginBottom: 12 },
  infoItem: { flex: 1, flexDirection: 'column' },
  infoLabel: { fontSize: 7, color: GRAY, marginBottom: 2 },
  infoValue: { fontSize: 9, fontFamily: 'Helvetica-Bold', color: DGRAY },

  // Tabela principal
  tableContainer: { marginBottom: 14 },
  tableSectionTitle: { fontSize: 8, fontFamily: 'Helvetica-Bold', color: DGRAY, marginBottom: 4 },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: BLUE,
    borderRadius: 3,
    paddingVertical: 5,
    paddingHorizontal: 4,
    marginBottom: 1,
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 4,
    paddingHorizontal: 4,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E7EB',
  },
  tableRowAlt: { backgroundColor: '#F9FAFB' },
  tableRowFalta: { backgroundColor: '#FEF2F2' },
  tableRowExtra: { backgroundColor: '#EFF6FF' },
  tableRowAtraso: { backgroundColor: '#FFFBEB' },
  tableRowFDS: { backgroundColor: '#F9FAFB' },

  // Colunas
  colData: { width: 38, fontFamily: 'Helvetica-Bold' },
  colDia: { width: 24, color: GRAY },
  colHora: { width: 40, textAlign: 'center' },
  colHoras: { width: 36, textAlign: 'right', fontFamily: 'Helvetica-Bold' },
  colExtra: { width: 36, textAlign: 'right' },
  colAtraso: { width: 36, textAlign: 'right' },
  colSaldo: { width: 40, textAlign: 'right', fontFamily: 'Helvetica-Bold' },
  colObs: { flex: 1, paddingLeft: 6 },

  thText: { color: WHITE, fontFamily: 'Helvetica-Bold', fontSize: 7 },
  tdText: { fontSize: 7.5, color: DGRAY },
  tdMono: { fontSize: 7.5 },

  // Resumo
  resumoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 14 },
  resumoCard: {
    width: '22.5%',
    backgroundColor: LGRAY,
    borderRadius: 4,
    padding: 8,
  },
  resumoLabel: { fontSize: 6.5, color: GRAY, marginBottom: 3 },
  resumoValue: { fontSize: 11, fontFamily: 'Helvetica-Bold', color: DGRAY },
  resumoSub: { fontSize: 6, color: GRAY, marginTop: 2 },

  // Ocorrências
  ocorrenciaItem: {
    borderWidth: 0.5,
    borderColor: '#E5E7EB',
    borderRadius: 4,
    padding: 8,
    marginBottom: 6,
  },
  ocorrenciaHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  ocorrenciaData: { fontSize: 8, fontFamily: 'Helvetica-Bold', color: DGRAY },
  badgePendente: { backgroundColor: '#FEF3C7', borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2 },
  badgeAprovada: { backgroundColor: '#DCFCE7', borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2 },
  badgeRejeitada: { backgroundColor: '#FEE2E2', borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2 },
  badgeText: { fontSize: 6.5, fontFamily: 'Helvetica-Bold' },
  ocorrenciaObs: { fontSize: 7, color: '#92400E', backgroundColor: '#FFFBEB', borderRadius: 3, padding: 5, marginTop: 4 },
  ocorrenciaGestor: { fontSize: 7, color: '#1E40AF', backgroundColor: '#EFF6FF', borderRadius: 3, padding: 5, marginTop: 3 },

  // Assinaturas
  signaturesSection: {
    position: 'absolute',
    bottom: 28,
    left: 28,
    right: 28,
  },
  signaturesTitle: { fontSize: 8, fontFamily: 'Helvetica-Bold', color: DGRAY, marginBottom: 16 },
  signaturesRow: { flexDirection: 'row', justifyContent: 'space-between' },
  sigBlock: { width: '45%' },
  sigLine: { borderTopWidth: 1, borderTopColor: DGRAY, marginBottom: 4 },
  sigLabel: { fontSize: 7, color: GRAY },
  sigName: { fontSize: 7.5, fontFamily: 'Helvetica-Bold', color: DGRAY, marginTop: 2 },

  // Footer
  footer: {
    position: 'absolute',
    bottom: 10,
    left: 28,
    right: 28,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  footerText: { fontSize: 6.5, color: '#9CA3AF' },
})

// ── Props ─────────────────────────────────────────────────────────────────────

export interface EspelhoPDFProps {
  empresaNome: string
  usuario: { nome: string; cargo: string }
  periodo: string
  de: string
  ate: string
  linhas: EspelhoLinha[]
  resumo: PeriodoResumo
  ocorrencias: PontoComUsuario[]
}

// ── Documento ─────────────────────────────────────────────────────────────────

export function EspelhoPDF({
  empresaNome, usuario, periodo, de, ate, linhas, resumo, ocorrencias,
}: EspelhoPDFProps) {
  const geradoEm = new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  }).format(new Date())

  return (
    <Document title={`Espelho de Ponto — ${usuario.nome}`} author={empresaNome}>
      {/* ── Página principal ── */}
      <Page size="A4" orientation="landscape" style={S.page}>

        {/* Header */}
        <View style={S.header}>
          <View style={S.headerLeft}>
            <Text style={S.empresaNome}>{empresaNome}</Text>
            <Text style={S.headerTitulo}>ESPELHO DE PONTO — DOCUMENTO OFICIAL</Text>
          </View>
          <View style={S.headerRight}>
            <Text style={S.headerPeriodo}>Período: {periodo}</Text>
            <Text style={S.headerPeriodo}>{de} até {ate}</Text>
            <Text style={S.headerGerado}>Gerado em {geradoEm}</Text>
          </View>
        </View>

        <View style={S.dividerBlue} />

        {/* Funcionário info */}
        <View style={S.infoBox}>
          <View style={S.infoItem}>
            <Text style={S.infoLabel}>FUNCIONÁRIO</Text>
            <Text style={S.infoValue}>{usuario.nome}</Text>
          </View>
          <View style={S.infoItem}>
            <Text style={S.infoLabel}>CARGO</Text>
            <Text style={S.infoValue}>{usuario.cargo}</Text>
          </View>
          <View style={S.infoItem}>
            <Text style={S.infoLabel}>DIAS TRABALHADOS</Text>
            <Text style={S.infoValue}>{resumo.diasTrabalhados} de {resumo.diasUteis} úteis</Text>
          </View>
          <View style={S.infoItem}>
            <Text style={S.infoLabel}>BANCO DE HORAS</Text>
            <Text style={[S.infoValue, { color: resumo.bancoMin >= 0 ? BLUE : RED }]}>
              {fmtMinSaldo(resumo.bancoMin)}
            </Text>
          </View>
        </View>

        {/* Tabela */}
        <View style={S.tableContainer}>
          <Text style={S.tableSectionTitle}>REGISTRO DIÁRIO DE HORÁRIOS</Text>

          {/* Header da tabela */}
          <View style={S.tableHeader}>
            <Text style={[S.thText, S.colData]}>Data</Text>
            <Text style={[S.thText, S.colDia]}>Dia</Text>
            <Text style={[S.thText, S.colHora]}>Entrada</Text>
            <Text style={[S.thText, S.colHora]}>Saída Alm.</Text>
            <Text style={[S.thText, S.colHora]}>Retorno</Text>
            <Text style={[S.thText, S.colHora]}>Saída</Text>
            <Text style={[S.thText, S.colHoras]}>Horas</Text>
            <Text style={[S.thText, S.colExtra]}>Extra</Text>
            <Text style={[S.thText, S.colAtraso]}>Atraso</Text>
            <Text style={[S.thText, S.colSaldo]}>Saldo</Text>
            <Text style={[S.thText, S.colObs]}>Observações</Text>
          </View>

          {/* Linhas */}
          {linhas.map((linha, idx) => {
            const isFDS     = linha.fimDeSemana
            const isFalta   = linha.diaUtil && !linha.presente
            const isExtra   = linha.extrasMin > 0
            const isAtraso  = linha.atrasoMin > 0 && !isExtra

            const rowStyle = isFDS   ? S.tableRowFDS
              : isFalta  ? S.tableRowFalta
              : isExtra  ? S.tableRowExtra
              : isAtraso ? S.tableRowAtraso
              : idx % 2 === 0 ? S.tableRow : { ...S.tableRow, ...S.tableRowAlt }

            const horasCell = isFDS ? '—'
              : isFalta ? 'FALTA'
              : linha.presente ? fmtMin(linha.horasTrabalhadasMin)
              : '—'

            const horasCellColor = isFalta ? RED : DGRAY

            return (
              <View key={linha.data} style={[S.tableRow, rowStyle]}>
                <Text style={[S.tdText, S.colData]}>{fmtDataPDF(linha.data)}</Text>
                <Text style={[S.tdText, S.colDia, { color: isFDS ? GRAY : DGRAY }]}>
                  {DIA_ABREV[linha.diaSemana]}
                </Text>
                <Text style={[S.tdMono, S.colHora]}>
                  {linha.presente ? fmtHoraTS(linha.entrada) : '—'}
                </Text>
                <Text style={[S.tdMono, S.colHora]}>
                  {linha.saidaAlmoco ? fmtHoraTS(linha.saidaAlmoco) : '—'}
                </Text>
                <Text style={[S.tdMono, S.colHora]}>
                  {linha.retornoAlmoco ? fmtHoraTS(linha.retornoAlmoco) : '—'}
                </Text>
                <Text style={[S.tdMono, S.colHora]}>
                  {linha.saida ? fmtHoraTS(linha.saida) : '—'}
                </Text>
                <Text style={[S.tdMono, S.colHoras, { color: horasCellColor }]}>{horasCell}</Text>
                <Text style={[S.tdMono, S.colExtra, { color: linha.extrasMin > 0 ? BLUE : GRAY }]}>
                  {linha.extrasMin > 0 ? fmtMin(linha.extrasMin) : '—'}
                </Text>
                <Text style={[S.tdMono, S.colAtraso, { color: linha.atrasoMin > 0 ? AMBER : GRAY }]}>
                  {linha.atrasoMin > 0 ? fmtMin(linha.atrasoMin) : '—'}
                </Text>
                <Text style={[
                  S.tdMono, S.colSaldo,
                  { color: linha.saldoMin >= 0 ? BLUE : RED },
                ]}>
                  {(linha.presente || linha.diaUtil) ? fmtMinSaldo(linha.saldoMin) : '—'}
                </Text>
                <Text style={[S.tdText, S.colObs, { color: AMBER }]}>
                  {(linha.observacao ?? (linha.statusOcorrencia !== 'nenhuma' ? linha.statusOcorrencia : '')).slice(0, 60)}
                </Text>
              </View>
            )
          })}
        </View>

        {/* Legenda */}
        <View style={{ flexDirection: 'row', gap: 16, marginBottom: 12 }}>
          {[
            { color: '#FEF2F2', label: 'Falta' },
            { color: '#FFFBEB', label: 'Atraso' },
            { color: '#EFF6FF', label: 'Hora extra' },
            { color: '#F9FAFB', label: 'Fim de semana' },
          ].map((l) => (
            <View key={l.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <View style={{ width: 10, height: 10, backgroundColor: l.color, borderWidth: 0.5, borderColor: '#E5E7EB', borderRadius: 2 }} />
              <Text style={{ fontSize: 6.5, color: GRAY }}>{l.label}</Text>
            </View>
          ))}
        </View>

        <View style={S.divider} />

        {/* Resumo do período */}
        <Text style={[S.tableSectionTitle, { marginBottom: 8 }]}>RESUMO DO PERÍODO</Text>
        <View style={S.resumoGrid}>
          {[
            { label: 'Dias úteis', value: String(resumo.diasUteis), sub: `${resumo.diasTrabalhados} trabalhados · ${resumo.diasFalta} faltas` },
            { label: 'Horas previstas', value: fmtMin(resumo.horasPrevistasMin), sub: 'Conforme jornada cadastrada' },
            { label: 'Horas trabalhadas', value: fmtMin(resumo.horasTrabalhadasMin), sub: resumo.horasTrabalhadasMin >= resumo.horasPrevistasMin ? 'Acima do previsto' : 'Abaixo do previsto', valueColor: DGRAY },
            { label: 'Banco de horas', value: fmtMinSaldo(resumo.bancoMin), sub: 'Saldo do período', valueColor: resumo.bancoMin >= 0 ? BLUE : RED },
            { label: 'Horas extras', value: fmtMin(resumo.extrasMin), sub: 'Acima da jornada', valueColor: BLUE },
            { label: 'Déficit', value: fmtMin(resumo.deficitMin), sub: 'Abaixo da jornada', valueColor: resumo.deficitMin > 0 ? RED : DGRAY },
            { label: 'Atrasos', value: `${resumo.numAtrasos}`, sub: `Total: ${fmtMin(resumo.totalAtrasoMin)}`, valueColor: resumo.numAtrasos > 0 ? AMBER : DGRAY },
            { label: 'Saídas antecipadas', value: `${resumo.numSaidasAntecipadas}`, sub: `Total: ${fmtMin(resumo.totalSaidaAntecipadaMin)}`, valueColor: resumo.numSaidasAntecipadas > 0 ? '#F97316' : DGRAY },
          ].map((card) => (
            <View key={card.label} style={S.resumoCard}>
              <Text style={S.resumoLabel}>{card.label.toUpperCase()}</Text>
              <Text style={[S.resumoValue, { color: card.valueColor ?? DGRAY }]}>{card.value}</Text>
              <Text style={S.resumoSub}>{card.sub}</Text>
            </View>
          ))}
        </View>

        {/* Assinaturas */}
        <View style={S.signaturesSection}>
          <View style={S.divider} />
          <Text style={S.signaturesTitle}>ASSINATURAS</Text>
          <View style={S.signaturesRow}>
            <View style={S.sigBlock}>
              <View style={S.sigLine} />
              <Text style={S.sigLabel}>Assinatura do Funcionário</Text>
              <Text style={S.sigName}>{usuario.nome}</Text>
            </View>
            <View style={S.sigBlock}>
              <View style={S.sigLine} />
              <Text style={S.sigLabel}>Assinatura da Empresa / Responsável</Text>
              <Text style={S.sigName}>{empresaNome}</Text>
            </View>
          </View>
        </View>

        {/* Footer */}
        <View style={S.footer} fixed>
          <Text style={S.footerText}>{empresaNome} · Espelho de Ponto · {usuario.nome}</Text>
          <Text style={S.footerText} render={({ pageNumber, totalPages }) => `Página ${pageNumber} de ${totalPages}`} />
        </View>
      </Page>

      {/* ── Página de ocorrências (só se tiver) ── */}
      {ocorrencias.length > 0 && (
        <Page size="A4" orientation="landscape" style={S.page}>
          {/* Header */}
          <View style={S.header}>
            <View style={S.headerLeft}>
              <Text style={S.empresaNome}>{empresaNome}</Text>
              <Text style={S.headerTitulo}>ESPELHO DE PONTO — OCORRÊNCIAS E JUSTIFICATIVAS</Text>
            </View>
            <View style={S.headerRight}>
              <Text style={S.headerPeriodo}>{usuario.nome} · {periodo}</Text>
            </View>
          </View>
          <View style={S.dividerBlue} />

          <Text style={[S.tableSectionTitle, { marginBottom: 10 }]}>
            OCORRÊNCIAS ({ocorrencias.length} registro{ocorrencias.length !== 1 ? 's' : ''})
          </Text>

          {ocorrencias.map((oc) => {
            const st = oc.status_ocorrencia
            const dataFmt = new Intl.DateTimeFormat('pt-BR').format(new Date(oc.data + 'T00:00:00'))
            const badgeStyle = st === 'aprovada' ? S.badgeAprovada : st === 'rejeitada' ? S.badgeRejeitada : S.badgePendente
            const badgeColor = st === 'aprovada' ? GREEN : st === 'rejeitada' ? RED : AMBER
            const statusLabel = st === 'aprovada' ? 'APROVADA' : st === 'rejeitada' ? 'REJEITADA' : 'PENDENTE'

            return (
              <View key={oc.id} style={S.ocorrenciaItem}>
                <View style={S.ocorrenciaHeader}>
                  <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                    <Text style={S.ocorrenciaData}>{dataFmt}</Text>
                    {oc.entrada && (
                      <Text style={{ fontSize: 7, color: GRAY }}>
                        Entrada: {fmtHoraTS(oc.entrada)}
                      </Text>
                    )}
                    {oc.saida && (
                      <Text style={{ fontSize: 7, color: GRAY }}>
                        Saída: {fmtHoraTS(oc.saida)}
                      </Text>
                    )}
                  </View>
                  <View style={badgeStyle}>
                    <Text style={[S.badgeText, { color: badgeColor }]}>{statusLabel}</Text>
                  </View>
                </View>

                {oc.observacao && (
                  <View style={S.ocorrenciaObs}>
                    <Text style={{ fontSize: 7, fontFamily: 'Helvetica-Bold', marginBottom: 2 }}>
                      Justificativa do Funcionário:
                    </Text>
                    <Text style={{ fontSize: 7 }}>{oc.observacao}</Text>
                  </View>
                )}

                {oc.observacao_gestor && (
                  <View style={S.ocorrenciaGestor}>
                    <Text style={{ fontSize: 7, fontFamily: 'Helvetica-Bold', marginBottom: 2 }}>
                      Observação do Gestor:
                    </Text>
                    <Text style={{ fontSize: 7 }}>{oc.observacao_gestor}</Text>
                  </View>
                )}

                {oc.analisado_em && (
                  <Text style={{ fontSize: 6.5, color: GRAY, marginTop: 4 }}>
                    Analisado em {new Intl.DateTimeFormat('pt-BR', {
                      day: '2-digit', month: '2-digit', year: 'numeric',
                      hour: '2-digit', minute: '2-digit',
                    }).format(new Date(oc.analisado_em))}
                  </Text>
                )}
              </View>
            )
          })}

          {/* Footer */}
          <View style={S.footer} fixed>
            <Text style={S.footerText}>{empresaNome} · Espelho de Ponto · {usuario.nome}</Text>
            <Text style={S.footerText} render={({ pageNumber, totalPages }) => `Página ${pageNumber} de ${totalPages}`} />
          </View>
        </Page>
      )}
    </Document>
  )
}
