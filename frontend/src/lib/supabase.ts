import { createClient } from '@supabase/supabase-js'
import type { SupabaseClient } from '@supabase/supabase-js'

type Table<Row, Insert, Update> = {
  Row: Row
  Insert: Insert
  Update: Update
  Relationships: []
}

export type EnquiryStatus = 'new' | 'in_progress' | 'completed'

export type Database = {
  public: {
    Tables: {
      profiles: Table<
        { id: string; full_name: string | null; role: 'customer' | 'admin'; created_at: string },
        { id: string },
        { full_name?: string | null }
      >
      enquiries: Table<
        {
          id: string
          user_id: string
          customer_name: string
          phone: string
          email: string | null
          service: string
          delivery_location: string
          quantity: string | null
          message: string | null
          status: EnquiryStatus
          created_at: string
        },
        {
          id?: string
          user_id: string
          customer_name: string
          phone: string
          email?: string | null
          service: string
          delivery_location: string
          quantity?: string | null
          message?: string | null
          status?: EnquiryStatus
          created_at?: string
        },
        Partial<{
          customer_name: string
          phone: string
          email: string | null
          service: string
          delivery_location: string
          quantity: string | null
          message: string | null
          status: EnquiryStatus
        }>
      >
    }
    Views: Record<string, never>
    Functions: {
      is_admin: { Args: Record<string, never>; Returns: boolean }
    }
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim()
const supabaseKey = (
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
  ?? import.meta.env.VITE_SUPABASE_ANON_KEY
)?.trim()

function isPlaceholder(value: string | undefined) {
  return !value || value.startsWith('your-')
}

function isValidProjectUrl(value: string | undefined) {
  if (!value) return false

  try {
    const url = new URL(value)
    return url.protocol === 'https:' || (url.protocol === 'http:' && url.hostname === 'localhost')
  } catch {
    return false
  }
}

export type SupabaseSetupStatus = 'missing' | 'invalid' | 'configured'

export const supabaseSetupStatus: SupabaseSetupStatus =
  isPlaceholder(supabaseUrl) || isPlaceholder(supabaseKey)
    ? 'missing'
    : isValidProjectUrl(supabaseUrl)
      ? 'configured'
      : 'invalid'

export const supabaseClient: SupabaseClient<Database> | null =
  supabaseSetupStatus === 'configured'
    ? createClient<Database>(supabaseUrl!, supabaseKey!)
    : null
