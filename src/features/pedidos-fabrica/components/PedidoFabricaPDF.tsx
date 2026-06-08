import {
  Document,
  Page,
  Text,
  View,
  Image,
  StyleSheet,
} from '@react-pdf/renderer'
import type { PedidoFabricaPDFData } from '../types'

const styles = StyleSheet.create({
  page: {
    fontFamily: 'Helvetica',
    fontSize: 9,
    color: '#111827',
    paddingTop: 40,
    paddingBottom: 60,
    paddingHorizontal: 50,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 2,
    borderBottomColor: '#d97706',
  },
  empresaBloco: { flexDirection: 'row', alignItems: 'flex-start', flex: 1 },
  logo:         { width: 60, height: 60, objectFit: 'contain', marginRight: 12 },
  empresaInfo:  { flex: 1 },
  empresaNome:  { fontSize: 14, fontFamily: 'Helvetica-Bold', color: '#92400e', marginBottom: 3 },
  empresaDetalhe: { color: '#6b7280', marginBottom: 2 },
  docBloco:     { alignItems: 'flex-end', minWidth: 140 },
  docTitulo:    { fontSize: 11, fontFamily: 'Helvetica-Bold', color: '#92400e', marginBottom: 4 },
  docNumero:    { fontSize: 16, fontFamily: 'Helvetica-Bold', color: '#111827', marginBottom: 4 },
  docDetalhe:   { color: '#6b7280', marginBottom: 2 },

  section:      { marginBottom: 20 },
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
  infoGrid:     { flexDirection: 'row', gap: 24 },
  infoBloco:    { flex: 1 },
  infoLabel:    { fontSize: 8, color: '#9ca3af', marginBottom: 2 },
  infoValor:    { fontFamily: 'Helvetica-Bold', color: '#111827' },

  tableHeader:     { flexDirection: 'row', backgroundColor: '#fef3c7', paddingVertical: 6, paddingHorizontal: 8, borderRadius: 4, marginBottom: 2 },
  tableHeaderText: { fontSize: 8, fontFamily: 'Helvetica-Bold', color: '#78350f' },
  itemRow:         { borderBottomWidth: 1, borderBottomColor: '#f3f4f6', paddingVertical: 6, paddingHorizontal: 8 },
  itemMainRow:     { flexDirection: 'row', alignItems: 'flex-start' },
  itemDescricao:   { flex: 1, color: '#111827', fontFamily: 'Helvetica-Bold' },
  itemNum:         { width: 45, textAlign: 'right', color: '#374151' },
  itemM2Row:       { flexDirection: 'row', marginTop: 3, backgroundColor: '#fffbeb', borderRadius: 3, paddingVertical: 3, paddingHorizontal: 6 },
  itemM2Text:      { color: '#92400e', fontSize: 8, marginRight: 12 },
  itemObs:         { fontSize: 8, color: '#6b7280', marginTop: 2 },

  footer: {
    position: 'absolute',
    bottom: 30,
    left: 50,
    right: 50,
    textAlign: 'center',
    color: '#9ca3af',
    fontSize: 7,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    paddingTop: 8,
  },
})

function fmtNum(v: number | null, d = 3) {
  if (v == null) return ''
  return Number(v).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d })
}

function fmtData(iso: string) {
  return new Intl.DateTimeFormat('pt-BR').format(new Date(iso))
}

export function PedidoFabricaPDF({ data }: { data: PedidoFabricaPDFData }) {
  const { pedido, itens, os, cliente, empresa } = data
  const pedidoNum = String(pedido.numero).padStart(6, '0')
  const osNum     = String(os.numero).padStart(6, '0')

  return (
    <Document title={`Pedido Fabrica #${pedidoNum}`} author={empresa.nome_fantasia ?? empresa.razao_social}>
      <Page size="A4" style={styles.page}>

        {/* Cabeçalho */}
        <View style={styles.header}>
          <View style={styles.empresaBloco}>
            {empresa.logo_url && <Image src={empresa.logo_url} style={styles.logo} />}
            <View style={styles.empresaInfo}>
              <Text style={styles.empresaNome}>{empresa.nome_fantasia ?? empresa.razao_social}</Text>
              {empresa.telefone && <Text style={styles.empresaDetalhe}>{empresa.telefone}</Text>}
              {empresa.email    && <Text style={styles.empresaDetalhe}>{empresa.email}</Text>}
            </View>
          </View>
          <View style={styles.docBloco}>
            <Text style={styles.docTitulo}>PEDIDO PARA FABRICA</Text>
            <Text style={styles.docNumero}>#{pedidoNum}</Text>
            <Text style={styles.docDetalhe}>Data: {fmtData(pedido.created_at)}</Text>
            <Text style={styles.docDetalhe}>OS: #{osNum}</Text>
          </View>
        </View>

        {/* Fornecedor + Cliente */}
        <View style={[styles.section, { marginBottom: 20 }]}>
          <Text style={styles.sectionTitle}>Destinatario e Cliente</Text>
          <View style={styles.infoGrid}>
            <View style={styles.infoBloco}>
              <Text style={styles.infoLabel}>Fornecedor</Text>
              <Text style={styles.infoValor}>{pedido.fornecedor}</Text>
            </View>
            <View style={styles.infoBloco}>
              <Text style={styles.infoLabel}>Cliente</Text>
              <Text style={styles.infoValor}>{cliente.nome}</Text>
              {cliente.telefone && (
                <Text style={{ color: '#374151', marginTop: 2 }}>{cliente.telefone}</Text>
              )}
            </View>
          </View>
        </View>

        {/* Itens */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Itens do Pedido</Text>

          <View style={styles.tableHeader}>
            <Text style={[styles.tableHeaderText, { flex: 1 }]}>Descricao</Text>
            <Text style={[styles.tableHeaderText, { width: 55, textAlign: 'right' }]}>Largura (m)</Text>
            <Text style={[styles.tableHeaderText, { width: 55, textAlign: 'right' }]}>Altura (m)</Text>
            <Text style={[styles.tableHeaderText, { width: 60, textAlign: 'right' }]}>Area (m2)</Text>
            <Text style={[styles.tableHeaderText, { width: 35, textAlign: 'right' }]}>Qtd</Text>
          </View>

          {itens.map((item) => (
            <View key={item.id} style={styles.itemRow}>
              <View style={styles.itemMainRow}>
                <Text style={styles.itemDescricao}>{item.descricao}</Text>
                <Text style={[styles.itemNum, { width: 55 }]}>{fmtNum(item.largura)}</Text>
                <Text style={[styles.itemNum, { width: 55 }]}>{fmtNum(item.altura)}</Text>
                <Text style={[styles.itemNum, { width: 60 }]}>{fmtNum(item.area, 4)}</Text>
                <Text style={styles.itemNum}>{item.quantidade}</Text>
              </View>
              {item.observacoes && (
                <Text style={styles.itemObs}>{item.observacoes}</Text>
              )}
            </View>
          ))}

          {itens.length === 0 && (
            <Text style={{ color: '#9ca3af', padding: 8 }}>Nenhum item neste pedido.</Text>
          )}
        </View>

        {/* Observações */}
        {pedido.observacoes && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Observacoes</Text>
            <Text style={{ color: '#374151', backgroundColor: '#fafafa', padding: 8, borderRadius: 4 }}>
              {pedido.observacoes}
            </Text>
          </View>
        )}

        {/* Rodapé */}
        <Text style={styles.footer}>
          Documento tecnico destinado exclusivamente ao fornecedor. Sem valor financeiro ou comercial.
        </Text>

      </Page>
    </Document>
  )
}
