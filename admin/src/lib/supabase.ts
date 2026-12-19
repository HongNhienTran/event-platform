import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database';

export type AdminSupabaseClient = SupabaseClient<Database>;

export function isSupabaseConfigured(): boolean {
  const url = import.meta.env.VITE_SUPABASE_URL?.trim();
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();
  return Boolean(url && anonKey);
}

let cachedClient: AdminSupabaseClient | null = null;

export function getAdminSupabaseClient(): AdminSupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (cachedClient) return cachedClient;

  const url = import.meta.env.VITE_SUPABASE_URL!.trim();
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY!.trim();

  cachedClient = createClient<Database>(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });

  return cachedClient;
}
