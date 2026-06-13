'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import type { ActionResult } from './types'

export async function atualizarEmpresa(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Não autenticado.' }

  const { data: perfil } = await supabase
    .from('usuarios')
    .select('cargo, empresa_id')
    .eq('id', user.id)
    .single()

  if (!perfil) return { error: 'Perfil não encontrado.' }
  if (perfil.cargo !== 'administrador') {
    return { error: 'Apenas administradores podem editar os dados da empresa.' }
  }

  const email = (formData.get('email') as string)?.trim()
  const cnpj = (formData.get('cnpj') as string)?.trim()
  const razaoSocial = (formData.get('razao_social') as string)?.trim()

  if (!razaoSocial) return { error: 'Razão Social é obrigatória.' }

  if (cnpj) {
    const digits = cnpj.replace(/\D/g, '')
    if (digits.length !== 14) return { error: 'CNPJ inválido. Informe os 14 dígitos.' }
  }

  if (email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) return { error: 'E-mail inválido.' }
  }

  const admin = createAdminClient()
  const { error } = await admin
    .from('empresas')
    .update({
      razao_social: razaoSocial,
      nome_fantasia: (formData.get('nome_fantasia') as string)?.trim() || null,
      cnpj: cnpj || undefined,
      telefone: (formData.get('telefone') as string)?.trim() || null,
      email: email || null,
      cep: (formData.get('cep') as string)?.trim() || null,
      endereco: (formData.get('endereco') as string)?.trim() || null,
      numero: (formData.get('numero') as string)?.trim() || null,
      bairro: (formData.get('bairro') as string)?.trim() || null,
      cidade: (formData.get('cidade') as string)?.trim() || null,
      estado: (formData.get('estado') as string)?.trim() || null,
      complemento: (formData.get('complemento') as string)?.trim() || null,
    })
    .eq('id', perfil.empresa_id)

  if (error) return { error: 'Erro ao atualizar dados da empresa.' }

  revalidatePath('/configuracoes/empresa')
  return { success: true }
}
