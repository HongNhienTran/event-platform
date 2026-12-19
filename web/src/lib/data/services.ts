import { unstable_cache } from 'next/cache';
import { CACHE_TAGS } from '@/lib/constants';
import { createPublicSupabaseClient } from '@/lib/supabase';
import type { Database } from '@/types/database';

export type ServiceRow = Database['public']['Tables']['services']['Row'];

export type ServiceSummary = Pick<
  ServiceRow,
  'id' | 'slug' | 'title' | 'summary' | 'cover_url' | 'cover_alt' | 'sort_order' | 'updated_at'
>;

async function fetchPublishedServices(): Promise<ServiceSummary[]> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('services')
    .select('id, slug, title, summary, cover_url, cover_alt, sort_order, updated_at')
    .eq('is_published', true)
    .order('sort_order', { ascending: true });

  if (error) {
    throw new Error(`Không thể tải danh sách dịch vụ: ${error.message}`);
  }

  return data ?? [];
}

export const getPublishedServices = unstable_cache(
  fetchPublishedServices,
  ['services-published'],
  {
    tags: [CACHE_TAGS.SERVICES],
    revalidate: 300,
  },
);

export async function getServiceBySlug(slug: string): Promise<ServiceRow | null> {
  const fetcher = unstable_cache(
    async () => {
      const supabase = createPublicSupabaseClient();
      if (!supabase) return null;

      const { data, error } = await supabase
        .from('services')
        .select(
          'id, slug, title, summary, content, cover_url, cover_alt, sort_order, is_published, created_at, updated_at',
        )
        .eq('slug', slug)
        .eq('is_published', true)
        .maybeSingle();

      if (error) {
        throw new Error(`Không thể tải chi tiết dịch vụ: ${error.message}`);
      }

      return data ?? null;
    },
    ['service-by-slug', slug],
    {
      tags: [CACHE_TAGS.SERVICES],
      revalidate: 300,
    },
  );

  return fetcher();
}
