/**
 * Seed inicial: cria a empresa Demarch Vidraçaria e o usuário administrador.
 *
 * Pré-requisitos:
 *   1. Migrations aplicadas no Supabase (000 → 003)
 *   2. SUPABASE_SERVICE_ROLE_KEY preenchido em .env.local
 *
 * Executar:
 *   npm run seed
 */

import { createClient } from '@supabase/supabase-js'
import { config } from 'dotenv'
import { resolve } from 'path'

config({ path: resolve(process.cwd(), '.env.local') })

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!

if (!SUPABASE_URL || !SERVICE_ROLE_KEY || SERVICE_ROLE_KEY === 'your-service-role-key') {
  console.error('❌  Preencha SUPABASE_SERVICE_ROLE_KEY em .env.local antes de executar o seed.')
  process.exit(1)
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
})

// UUID fixo para a empresa seed (reproduzível em qualquer ambiente)
const EMPRESA_ID = '00000000-0000-4000-a000-000000000001'

async function seed() {
  console.log('🌱  Iniciando seed...\n')

  // ── 1. Empresa ──────────────────────────────────────────────────────────────
  console.log('1/2  Criando empresa...')

  const { error: empresaError } = await supabase
    .from('empresas')
    .upsert(
      {
        id: EMPRESA_ID,
        razao_social: 'Demarch Vidraçaria Ltda',
        nome_fantasia: 'Demarch Vidraçaria',
        cnpj: '00.000.000/0001-00',
        plano: 'profissional',
        ativo: true,
      },
      { onConflict: 'id' }
    )

  if (empresaError) {
    console.error('   ❌  Erro ao criar empresa:', empresaError.message)
    process.exit(1)
  }

  console.log(`   ✓  Empresa criada  (id: ${EMPRESA_ID})\n`)

  // ── 2. Usuário admin ────────────────────────────────────────────────────────
  // O trigger handle_new_user() cria automaticamente a linha em public.usuarios
  // usando os metadados passados abaixo.
  console.log('2/2  Criando usuário administrador...')

  const { data: authData, error: authError } = await supabase.auth.admin.createUser({
    email: 'admin@demarch.com',
    password: 'Demarch@2024!',
    email_confirm: true,
    user_metadata: {
      nome: 'Administrador',
    },
    app_metadata: {
      empresa_id: EMPRESA_ID,
      cargo: 'administrador',
    },
  })

  if (authError) {
    if (authError.message.includes('already been registered')) {
      console.log('   ⚠️   Usuário já existe, pulando.\n')
    } else {
      console.error('   ❌  Erro ao criar usuário:', authError.message)
      process.exit(1)
    }
  } else {
    console.log(`   ✓  Usuário criado  (id: ${authData.user.id})`)
  }

  console.log('\n✅  Seed concluído!')
  console.log('   Email:  admin@demarch.com')
  console.log('   Senha:  Demarch@2024!')
  console.log('   ⚠️   Troque a senha após o primeiro login.\n')
}

seed()
