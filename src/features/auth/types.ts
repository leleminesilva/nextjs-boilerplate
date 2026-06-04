import type { CargoEnum, Database } from '@/types/supabase'

export type Cargo = CargoEnum

export type UserProfile = Database['public']['Tables']['usuarios']['Row']

export interface SessionUser {
  id: string
  email: string
  profile: UserProfile | null
}
