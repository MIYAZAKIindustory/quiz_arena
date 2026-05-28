/**
 * Supabase 接続用プレースホルダー。
 * 本番接続時は @supabase/supabase-js を導入し、
 * repository の memoryStore 実装を差し替えてください。
 */

export function isSupabaseConfigured(): boolean {
  return !!(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export function getSupabaseClient() {
  if (!isSupabaseConfigured()) {
    throw new Error("Supabase environment variables are not configured");
  }
  // import { createClient } from '@supabase/supabase-js'
  // return createClient(url, key)
  throw new Error("Supabase client not implemented yet (MVP uses memory store)");
}
