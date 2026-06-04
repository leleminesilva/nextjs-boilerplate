'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { SessionUser } from '../types'

export function useUser() {
  const [user, setUser] = useState<SessionUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()

    async function loadUser(authUserId: string, authEmail: string) {
      const { data: profile } = await supabase
        .from('usuarios')
        .select('*')
        .eq('id', authUserId)
        .single()

      setUser({ id: authUserId, email: authEmail, profile: profile ?? null })
      setLoading(false)
    }

    supabase.auth.getUser().then(({ data: { user: authUser } }) => {
      if (!authUser) {
        setUser(null)
        setLoading(false)
        return
      }
      loadUser(authUser.id, authUser.email!)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session?.user) {
        setUser(null)
      } else {
        loadUser(session.user.id, session.user.email!)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  return { user, loading }
}
