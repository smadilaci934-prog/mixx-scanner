import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

let supabaseClient = null

if (supabaseUrl && supabaseAnonKey) {
  supabaseClient = createClient(supabaseUrl, supabaseAnonKey)
}

export function getSupabaseClient() {
  if (!supabaseClient) {
    throw new Error('Не настроен Supabase: заполните VITE_SUPABASE_URL и VITE_SUPABASE_ANON_KEY в .env')
  }

  return supabaseClient
}

export function getSupabaseBucketName() {
  return import.meta.env.VITE_SUPABASE_BUCKET || 'kitchen-assets'
}
