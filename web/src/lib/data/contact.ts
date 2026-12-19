import { unstable_cache } from 'next/cache';
import { CACHE_TAGS } from '@/lib/constants';
import { createPublicSupabaseClient } from '@/lib/supabase';
import type { Database } from '@/types/database';

export type ContactChannel = Database['public']['Tables']['contact_channels']['Row'];

async function fetchVisibleContactChannels(): Promise<ContactChannel[]> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('contact_channels')
    .select('id, type, label, value, url, is_visible, sort_order')
    .eq('is_visible', true)
    .order('sort_order', { ascending: true });

  if (error) {
    throw new Error(`Không thể tải kênh liên hệ: ${error.message}`);
  }

  return data ?? [];
}

export const getVisibleContactChannels = unstable_cache(
  fetchVisibleContactChannels,
  ['contact-channels-visible'],
  {
    tags: [CACHE_TAGS.CONTACT_CHANNELS],
    revalidate: 300,
  },
);
