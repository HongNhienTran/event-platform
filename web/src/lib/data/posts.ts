import { unstable_cache } from 'next/cache';
import { CACHE_TAGS } from '@/lib/constants';
import { createPublicSupabaseClient } from '@/lib/supabase';
import type { Database } from '@/types/database';

export type PostRow = Database['public']['Tables']['posts']['Row'];
export type PostSummary = Pick<
  PostRow,
  | 'id'
  | 'slug'
  | 'title'
  | 'excerpt'
  | 'cover_url'
  | 'cover_alt'
  | 'tags'
  | 'type'
  | 'event_id'
  | 'published_at'
  | 'author_name'
  | 'updated_at'
>;

async function fetchPublishedPosts(): Promise<PostSummary[]> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('posts')
    .select(
      'id, slug, title, excerpt, cover_url, cover_alt, tags, type, event_id, published_at, author_name, updated_at',
    )
    .eq('status', 'published')
    .order('published_at', { ascending: false });

  if (error) {
    throw new Error(`Không thể tải danh sách bài viết: ${error.message}`);
  }

  return data ?? [];
}

export const getPublishedPosts = unstable_cache(
  fetchPublishedPosts,
  ['posts-published'],
  {
    tags: [CACHE_TAGS.POSTS],
    revalidate: 300,
  },
);

export async function getPostBySlug(slug: string): Promise<PostRow | null> {
  const fetcher = unstable_cache(
    async () => {
      const supabase = createPublicSupabaseClient();
      if (!supabase) return null;

      const { data, error } = await supabase
        .from('posts')
        .select(
          'id, slug, title, excerpt, content, cover_url, cover_alt, seo_title, seo_description, tags, type, event_id, status, published_at, author_name, created_at, updated_at',
        )
        .eq('slug', slug)
        .eq('status', 'published')
        .maybeSingle();

      if (error) {
        throw new Error(`Không thể tải chi tiết bài viết: ${error.message}`);
      }

      return data ?? null;
    },
    ['post-by-slug', slug],
    {
      tags: [CACHE_TAGS.POSTS],
      revalidate: 300,
    },
  );

  return fetcher();
}
