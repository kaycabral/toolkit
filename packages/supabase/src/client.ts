import { createBrowserClient } from '@supabase/ssr'
import type { SupabaseClient } from '@supabase/supabase-js'
import { supabasePublicConfig } from './config'

/**
 * Browser Supabase client (Auth, Storage, …). `createBrowserClient` keeps a
 * singleton, so calling this per render is cheap. `null` when Supabase is not
 * configured. Pass the app's generated `Database` type for typed queries.
 */
export function getSupabaseBrowserClient<Database = unknown>(): SupabaseClient<Database> | null {
  const config = supabasePublicConfig()
  return config ? createBrowserClient<Database>(config.url, config.key) : null
}
