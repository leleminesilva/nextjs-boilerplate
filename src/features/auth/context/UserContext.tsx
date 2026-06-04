'use client'

import { createContext, useContext } from 'react'
import type { Database } from '@/types/supabase'

type UserProfile = Database['public']['Tables']['usuarios']['Row']

interface UserContextValue {
  profile: UserProfile
}

const UserContext = createContext<UserContextValue | null>(null)

export function UserProvider({
  profile,
  children,
}: {
  profile: UserProfile
  children: React.ReactNode
}) {
  return <UserContext.Provider value={{ profile }}>{children}</UserContext.Provider>
}

export function useProfile(): UserProfile {
  const ctx = useContext(UserContext)
  if (!ctx) throw new Error('useProfile must be used inside (dashboard) layout')
  return ctx.profile
}
