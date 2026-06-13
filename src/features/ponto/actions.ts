'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import type { ActionResult, CampoRegistro, TipoRegistro, StatusOcorrencia, PontoRow } from './types'

function hojeISO(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export async function registrarPonto(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado.' }

  const { data: perfil } = await supabase
    .from('usuarios')
    .select('empresa_id')
    .eq('id', user.id)
    .single()
  if (!perfil) return { error: 'Perfil não encontrado.' }

  const campo       = formData.get('campo') as CampoRegistro
  const tipoRegistro = (formData.get('tipo_registro') ?? 'empresa') as TipoRegistro
  const observacao  = (formData.get('observacao') as string)?.trim() || null
  const latitude    = formData.get('latitude')  ? Number(formData.get('latitude'))  : null
  const longitude   = formData.get('longitude') ? Number(formData.get('longitude')) : null
  const endereco    = (formData.get('endereco')   as string)?.trim() || null
  const precisao    = formData.get('precisao')  ? Number(formData.get('precisao'))  : null
  const navegador   = (formData.get('navegador')   as string)?.trim() || null
  const dispositivo = (formData.get('dispositivo') as string)?.trim() || null

  const camposValidos: CampoRegistro[] = ['entrada', 'saida_almoco', 'retorno_almoco', 'saida']
  if (!camposValidos.includes(campo)) return { error: 'Campo inválido.' }

  const hoje = hojeISO()
  const agora = new Date().toISOString()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const sb = supabase as any

  const { data: pontoExistente } = await sb
    .from('pontos')
    .select('id, entrada, saida_almoco, retorno_almoco, saida')
    .eq('usuario_id', user.id)
    .eq('data', hoje)
    .single()

  const pontoAtual = pontoExistente as Pick<PontoRow, 'id' | 'entrada' | 'saida_almoco' | 'retorno_almoco' | 'saida'> | null
  const temOcorrencia: StatusOcorrencia = observacao ? 'pendente' : 'nenhuma'

  if (!pontoAtual) {
    if (campo !== 'entrada') return { error: 'Registre a entrada primeiro.' }

    const { error } = await sb.from('pontos').insert({
      empresa_id:        perfil.empresa_id,
      usuario_id:        user.id,
      data:              hoje,
      entrada:           agora,
      tipo_registro:     tipoRegistro,
      latitude,
      longitude,
      endereco,
      precisao,
      navegador,
      dispositivo,
      observacao,
      status_ocorrencia: temOcorrencia,
    })

    if (error) return { error: 'Erro ao registrar entrada.' }
  } else {
    if (pontoAtual[campo]) {
      return { error: `${campo.replace(/_/g, ' ')} já registrado hoje.` }
    }

    const updates: Record<string, unknown> = { [campo]: agora }
    if (observacao)  { updates.observacao = observacao; updates.status_ocorrencia = 'pendente' }
    if (latitude)    updates.latitude    = latitude
    if (longitude)   updates.longitude   = longitude
    if (endereco)    updates.endereco    = endereco
    if (precisao)    updates.precisao    = precisao
    if (navegador)   updates.navegador   = navegador
    if (dispositivo) updates.dispositivo = dispositivo

    const { error } = await sb.from('pontos').update(updates).eq('id', pontoAtual.id)
    if (error) return { error: 'Erro ao atualizar registro.' }
  }

  revalidatePath('/ponto')
  revalidatePath('/ponto/meu')
  return { success: true }
}

export async function registrarAdicional(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado.' }

  const { data: perfil } = await supabase
    .from('usuarios')
    .select('empresa_id')
    .eq('id', user.id)
    .single()
  if (!perfil) return { error: 'Perfil não encontrado.' }

  const observacao = (formData.get('observacao') as string)?.trim()
  const latitude   = Number(formData.get('latitude'))
  const longitude  = Number(formData.get('longitude'))
  const endereco   = (formData.get('endereco') as string)?.trim() || null
  const pontoId    = (formData.get('ponto_id') as string) || null

  if (!observacao) return { error: 'Observação é obrigatória.' }
  if (!latitude || !longitude) return { error: 'Localização é obrigatória.' }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any).from('ponto_registros_adicionais').insert({
    empresa_id:    perfil.empresa_id,
    usuario_id:    user.id,
    ponto_id:      pontoId,
    registrado_em: new Date().toISOString(),
    latitude,
    longitude,
    endereco,
    observacao,
  })

  if (error) return { error: 'Erro ao salvar registro adicional.' }

  revalidatePath('/ponto')
  revalidatePath('/ponto/meu')
  return { success: true }
}

export async function analisarOcorrencia(
  pontoId: string,
  status: 'aprovada' | 'rejeitada',
  observacaoGestor?: string
): Promise<ActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado.' }

  const { data: perfil } = await supabase
    .from('usuarios')
    .select('cargo')
    .eq('id', user.id)
    .single()

  if (!perfil || !['administrador', 'gestor'].includes(perfil.cargo)) {
    return { error: 'Sem permissão.' }
  }

  const admin = createAdminClient()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (admin as any)
    .from('pontos')
    .update({
      status_ocorrencia: status as StatusOcorrencia,
      analisado_por: user.id,
      analisado_em: new Date().toISOString(),
      observacao_gestor: observacaoGestor?.trim() || null,
    })
    .eq('id', pontoId)

  if (error) return { error: 'Erro ao analisar ocorrência.' }

  revalidatePath('/ponto/equipe')
  revalidatePath('/ponto/relatorios')
  return { success: true }
}
