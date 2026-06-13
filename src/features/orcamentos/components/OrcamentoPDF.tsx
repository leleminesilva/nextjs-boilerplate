import {
  Document,
  Page,
  Text,
  View,
  Image,
  StyleSheet,
} from '@react-pdf/renderer'
import type { OrcamentoPDFData } from '../services/orcamentos-pdf.service'

// ── Estilos ──────────────────────────────────────────────────

const styles = StyleSheet.create({
  page: {
    fontFamily: 'Helvetica',
    fontSize: 9,
    color: '#111827',
    paddingTop: 40,
    paddingBottom: 60,
    paddingHorizontal: 50,
  },

  // Cabeçalho
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 2,
    borderBottomColor: '#1d4ed8',
  },
  logo: {
    width: 60,
    height: 60,
    objectFit: 'contain',
    marginRight: 12,
  },
  empresaBloco: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
  },
  empresaInfo: { flex: 1 },
  empresaNome: {
    fontSize: 14,
    fontFamily: 'Helvetica-Bold',
    color: '#1e40af',
    marginBottom: 3,
  },
  empresaDetalhe: { color: '#6b7280', marginBottom: 2 },
  docBloco: { alignItems: 'flex-end', minWidth: 130 },
  docTitulo: {
    fontSize: 13,
    fontFamily: 'Helvetica-Bold',
    color: '#1e40af',
    marginBottom: 4,
  },
  docNumero: {
    fontSize: 16,
    fontFamily: 'Helvetica-Bold',
    color: '#111827',
    marginBottom: 4,
  },
  docData: { color: '#6b7280' },

  // Seções
  section: { marginBottom: 20 },
  sectionTitle: {
    fontSize: 8,
    fontFamily: 'Helvetica-Bold',
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 6,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  clienteNome: {
    fontSize: 11,
    fontFamily: 'Helvetica-Bold',
    color: '#111827',
    marginBottom: 3,
  },
  clienteDetalhe: { color: '#374151', marginBottom: 2 },
  clienteEndereco: { color: '#6b7280', marginTop: 2 },

  // Tabela de itens
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f3f4f6',
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 4,
    marginBottom: 2,
  },
  tableHeaderText: {
    fontSize: 8,
    fontFamily: 'Helvetica-Bold',
    color: '#374151',
  },
  itemRow: {
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  itemMainRow: { flexDirection: 'row', alignItems: 'flex-start' },
  itemDescricao: { flex: 1, color: '#111827', fontFamily: 'Helvetica-Bold' },
  itemM2Row: {
    flexDirection: 'row',
    marginTop: 3,
    backgroundColor: '#eff6ff',
    borderRadius: 3,
    paddingVertical: 3,
    paddingHorizontal: 6,
    alignItems: 'center',
  },
  itemM2Text: { color: '#1d4ed8', fontSize: 8, marginRight: 10 },
  itemNum: { width: 55, textAlign: 'right', color: '#374151' },
  itemTotal: {
    width: 70,
    textAlign: 'right',
    fontFamily: 'Helvetica-Bold',
    color: '#111827',
  },

  // Resumo financeiro
  resumo: { marginLeft: 'auto', width: 220 },
  resumoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
    paddingHorizontal: 8,
  },
  resumoLabel: { color: '#374151' },
  resumoValor: { color: '#374151', fontFamily: 'Helvetica' },
  resumoTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    paddingHorizontal: 8,
    marginTop: 3,
    backgroundColor: '#1d4ed8',
    borderRadius: 4,
  },
  resumoTotalLabel: {
    fontFamily: 'Helvetica-Bold',
    color: '#ffffff',
    fontSize: 10,
  },
  resumoTotalValor: {
    fontFamily: 'Helvetica-Bold',
    color: '#ffffff',
    fontSize: 10,
  },

  // Observações
  obsTexto: {
    color: '#374151',
    lineHeight: 1.5,
    backgroundColor: '#f9fafb',
    padding: 8,
    borderRadius: 4,
  },

  // Rodapé
  footer: {
    marginTop: 30,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  footerValidade: { color: '#6b7280' },
  footerAssinatura: { alignItems: 'center' },
  footerLinha: {
    width: 180,
    borderBottomWidth: 1,
    borderBottomColor: '#374151',
    marginBottom: 4,
  },
  footerAssinaturaLabel: { color: '#6b7280', fontSize: 8 },

  // Aviso legal
  avisoLegal: {
    marginTop: 18,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  avisoTitulo: {
    fontSize: 7,
    fontFamily: 'Helvetica-Bold',
    color: '#6b7280',
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  avisoTexto: {
    fontSize: 7,
    color: '#9ca3af',
    lineHeight: 1.5,
  },
})

// ── Helpers ──────────────────────────────────────────────────

function brl(value: number) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)
}

function fmtNum(value: number | null, decimals = 3) {
  if (value == null) return ''
  return Number(value).toLocaleString('pt-BR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

function fmtData(iso: string) {
  return new Intl.DateTimeFormat('pt-BR').format(new Date(iso))
}

// ── Componente principal ─────────────────────────────────────

export function OrcamentoPDF({ data }: { data: OrcamentoPDFData }) {
  const { orcamento, itens, cliente, enderecoPrincipal, empresa } = data

  const subtotal   = Number(orcamento.subtotal)
  const instalacao = Number(orcamento.instalacao ?? 0)
  const frete      = Number(orcamento.frete      ?? 0)
  const desconto   = Number(orcamento.desconto   ?? 0)
  const total      = Number(orcamento.total)

  // Linha de endereço do cliente
  const enderecoLinhas: string[] = []
  if (enderecoPrincipal) {
    const linha1 = [
      enderecoPrincipal.logradouro,
      enderecoPrincipal.numero,
      enderecoPrincipal.complemento,
    ].filter(Boolean).join(', ')
    const linha2 = [
      enderecoPrincipal.bairro,
      `${enderecoPrincipal.cidade}/${enderecoPrincipal.estado}`,
      enderecoPrincipal.cep,
    ].filter(Boolean).join(' — ')
    if (linha1) enderecoLinhas.push(linha1)
    if (linha2) enderecoLinhas.push(linha2)
  }

  return (
    <Document
      title={`Orçamento #${orcamento.numero}`}
      author={empresa.nome_fantasia ?? empresa.razao_social}
    >
      <Page size="A4" style={styles.page}>

        {/* ── Cabeçalho ──────────────────────────────── */}
        <View style={styles.header}>
          <View style={styles.empresaBloco}>
            {empresa.logo_url && (
              <Image src={empresa.logo_url} style={styles.logo} />
            )}
            <View style={styles.empresaInfo}>
              <Text style={styles.empresaNome}>
                {empresa.nome_fantasia ?? empresa.razao_social}
              </Text>
              {empresa.telefone && (
                <Text style={styles.empresaDetalhe}>{empresa.telefone}</Text>
              )}
              {empresa.email && (
                <Text style={styles.empresaDetalhe}>{empresa.email}</Text>
              )}
              <Text style={styles.empresaDetalhe}>CNPJ: {empresa.cnpj}</Text>
            </View>
          </View>

          <View style={styles.docBloco}>
            <Text style={styles.docTitulo}>ORÇAMENTO</Text>
            <Text style={styles.docNumero}>#{orcamento.numero}</Text>
            <Text style={styles.docData}>
              Emitido em {fmtData(orcamento.created_at)}
            </Text>
          </View>
        </View>

        {/* ── Dados do cliente ───────────────────────── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Dados do Cliente</Text>
          <Text style={styles.clienteNome}>{cliente.nome}</Text>
          {cliente.telefone && (
            <Text style={styles.clienteDetalhe}>{cliente.telefone}</Text>
          )}
          {cliente.email && (
            <Text style={styles.clienteDetalhe}>{cliente.email}</Text>
          )}
          {cliente.cpf_cnpj && (
            <Text style={styles.clienteDetalhe}>{cliente.cpf_cnpj}</Text>
          )}
          {enderecoLinhas.map((l, i) => (
            <Text key={i} style={styles.clienteEndereco}>{l}</Text>
          ))}
        </View>

        {/* ── Itens ──────────────────────────────────── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Itens do Orçamento</Text>

          {/* Cabeçalho da tabela */}
          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderText, { flex: 1 }]}>Descrição / Produto</Text>
            <Text style={[styles.tableHeaderText, { width: 55, textAlign: 'right' }]}>Qtd</Text>
            <Text style={[styles.tableHeaderText, { width: 70, textAlign: 'right' }]}>Total</Text>
          </View>

          {itens.map((item) => {
            const comMedidas =
              item.largura != null && item.altura != null && item.area != null

            return (
              <View key={item.id} style={styles.itemRow}>
                <View style={styles.itemMainRow}>
                  <Text style={styles.itemDescricao}>{item.descricao}</Text>
                  <Text style={styles.itemNum}>{Number(item.quantidade).toLocaleString('pt-BR')}</Text>
                  <Text style={styles.itemTotal}>{brl(Number(item.total))}</Text>
                </View>

                {comMedidas && (
                  <View style={styles.itemM2Row}>
                    <Text style={styles.itemM2Text}>
                      {fmtNum(item.largura)} m x {fmtNum(item.altura)} m = {fmtNum(item.area, 4)} m2
                    </Text>
                    {item.valor_m2 != null && (
                      <Text style={styles.itemM2Text}>
                        {brl(Number(item.valor_m2))}/m2
                      </Text>
                    )}
                    <Text style={[styles.itemM2Text, { marginRight: 0 }]}>
                      Vlr unit.: {brl(Number(item.valor_unitario))}
                    </Text>
                  </View>
                )}

                {!comMedidas && (
                  <Text style={{ fontSize: 8, color: '#9ca3af', marginTop: 2, paddingLeft: 0 }}>
                    Vlr unit.: {brl(Number(item.valor_unitario))}
                  </Text>
                )}
              </View>
            )
          })}
        </View>

        {/* ── Resumo financeiro ──────────────────────── */}
        <View style={styles.resumo}>
          <View style={styles.resumoRow}>
            <Text style={styles.resumoLabel}>Subtotal</Text>
            <Text style={styles.resumoValor}>{brl(subtotal)}</Text>
          </View>
          {instalacao > 0 && (
            <View style={styles.resumoRow}>
              <Text style={styles.resumoLabel}>Instalação</Text>
              <Text style={styles.resumoValor}>{brl(instalacao)}</Text>
            </View>
          )}
          {frete > 0 && (
            <View style={styles.resumoRow}>
              <Text style={styles.resumoLabel}>Frete</Text>
              <Text style={styles.resumoValor}>{brl(frete)}</Text>
            </View>
          )}
          {desconto > 0 && (
            <View style={styles.resumoRow}>
              <Text style={styles.resumoLabel}>Desconto</Text>
              <Text style={styles.resumoValor}>- {brl(desconto)}</Text>
            </View>
          )}
          <View style={styles.resumoTotalRow}>
            <Text style={styles.resumoTotalLabel}>TOTAL</Text>
            <Text style={styles.resumoTotalValor}>{brl(total)}</Text>
          </View>
        </View>

        {/* ── Observações ────────────────────────────── */}
        {orcamento.observacoes && (
          <View style={[styles.section, { marginTop: 20 }]}>
            <Text style={styles.sectionTitle}>Observações</Text>
            <Text style={styles.obsTexto}>{orcamento.observacoes}</Text>
          </View>
        )}

        {/* ── Rodapé ─────────────────────────────────── */}
        <View style={styles.footer}>
          <View>
            <Text style={styles.footerValidade}>
              Validade: {fmtData(new Date(new Date(orcamento.created_at).getTime() + orcamento.validade_dias * 864e5).toISOString())}
            </Text>
            <Text style={[styles.footerValidade, { marginTop: 2 }]}>
              Válido por {orcamento.validade_dias} dias a partir da emissão.
            </Text>
          </View>
          <View style={styles.footerAssinatura}>
            <View style={styles.footerLinha} />
            <Text style={styles.footerAssinaturaLabel}>
              Assinatura do cliente
            </Text>
          </View>
        </View>

        {/* ── Aviso Legal ─────────────────────────────── */}
        <View style={styles.avisoLegal}>
          <Text style={styles.avisoTitulo}>IMPORTANTE:</Text>
          <Text style={styles.avisoTexto}>
            {'Qualquer pagamento realizado referente a este orçamento, seja entrada, sinal, valor parcial, metade do valor total ou pagamento parcelado, será considerado como aceite formal da proposta comercial e terá a mesma validade jurídica da assinatura do cliente.\n\nAo efetuar qualquer pagamento, o cliente declara estar ciente e de acordo com todos os itens, medidas, materiais, valores, prazos e condições descritas neste orçamento.'}
          </Text>
        </View>

      </Page>
    </Document>
  )
}
