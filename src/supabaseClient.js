import { createClient } from '@supabase/supabase-js'

const supabaseUrl = String(import.meta.env.VITE_SUPABASE_URL || '')
  .replace(/[\r\n\s]+/g, '')
  .trim()

const supabaseAnonKey = String(import.meta.env.VITE_SUPABASE_ANON_KEY || '')
  .replace(/[\r\n\s]+/g, '')
  .trim()

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
