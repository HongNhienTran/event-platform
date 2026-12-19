import { unstable_cache } from 'next/cache';
import { CACHE_TAGS } from '@/lib/constants';
import { createPublicSupabaseClient } from '@/lib/supabase';
import { getMediaPublicUrl } from '@/lib/media';
import {
  groupPublishedEvents,
  selectEventBannerItems,
  type EventRow,
  type GroupedEvents,
} from '@/lib/events/grouping';
import type { PostSummary } from './posts';

export type EventImageItem = {
  mediaId: string;
  url: string;
  alt: string;
  width: number | null;
  height: number | null;
  sortOrder: number;
};

async function fetchPublishedEvents(): Promise<EventRow[]> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('events_with_phase')
    .select(
      'id, slug, title, summary, content, cover_url, cover_alt, location, start_at, end_at, registration_url, status, is_featured, created_at, updated_at, phase',
    )
    .eq('status', 'published')
    .order('start_at', { ascending: true });

  if (error) {
    throw new Error(`Không thể tải danh sách sự kiện: ${error.message}`);
  }

  return (data ?? []) as EventRow[];
}

export const getPublishedEvents = unstable_cache(
  fetchPublishedEvents,
  ['events-published'],
  {
    tags: [CACHE_TAGS.EVENTS],
    revalidate: 60,
  },
);

export async function getGroupedEvents(): Promise<{
  grouped: GroupedEvents;
  bannerItems: EventRow[];
  all: EventRow[];
}> {
  const events = await getPublishedEvents();
  const grouped = groupPublishedEvents(events);
  const bannerItems = selectEventBannerItems(grouped, 5);
  return { grouped, bannerItems, all: events };
}

export async function getEventBySlug(slug: string): Promise<EventRow | null> {
  const fetcher = unstable_cache(
    async () => {
      const supabase = createPublicSupabaseClient();
      if (!supabase) return null;

      const { data, error } = await supabase
        .from('events_with_phase')
        .select(
          'id, slug, title, summary, content, cover_url, cover_alt, location, start_at, end_at, registration_url, status, is_featured, created_at, updated_at, phase',
        )
        .eq('slug', slug)
        .eq('status', 'published')
        .maybeSingle();

      if (error) {
        throw new Error(`Không thể tải chi tiết sự kiện: ${error.message}`);
      }

      return (data as EventRow | null) ?? null;
    },
    ['event-by-slug', slug],
    {
      tags: [CACHE_TAGS.EVENTS],
      revalidate: 60,
    },
  );

  return fetcher();
}

export async function getEventSummaryById(
  eventId: string,
): Promise<Pick<EventRow, 'id' | 'slug' | 'title' | 'start_at' | 'end_at' | 'location' | 'phase'> | null> {
  const fetcher = unstable_cache(
    async () => {
      const supabase = createPublicSupabaseClient();
      if (!supabase) return null;

      const { data, error } = await supabase
        .from('events_with_phase')
        .select('id, slug, title, start_at, end_at, location, phase')
        .eq('id', eventId)
        .eq('status', 'published')
        .maybeSingle();

      if (error) {
        throw new Error(`Không thể tải sự kiện liên quan: ${error.message}`);
      }

      return data ?? null;
    },
    ['event-summary-by-id', eventId],
    {
      tags: [CACHE_TAGS.EVENTS],
      revalidate: 60,
    },
  );

  return fetcher();
}

export async function getEventImages(eventId: string): Promise<EventImageItem[]> {
  const fetcher = unstable_cache(
    async () => {
      const supabase = createPublicSupabaseClient();
      if (!supabase) return [];

      const { data: rows, error } = await supabase
        .from('event_images')
        .select('media_id, sort_order')
        .eq('event_id', eventId)
        .order('sort_order', { ascending: true });

      if (error) {
        throw new Error(`Không thể tải bộ ảnh sự kiện: ${error.message}`);
      }

      if (!rows || rows.length === 0) return [];

      const mediaIds = rows.map((r) => r.media_id);
      const { data: mediaRows, error: mediaError } = await supabase
        .from('media')
        .select('id, path, alt, width, height')
        .in('id', mediaIds);

      if (mediaError) {
        throw new Error(`Không thể tải thông tin ảnh sự kiện: ${mediaError.message}`);
      }

      const mediaMap = new Map((mediaRows ?? []).map((m) => [m.id, m]));
      const result: EventImageItem[] = [];

      for (const row of rows) {
        const media = mediaMap.get(row.media_id);
        if (!media) continue;
        const url = getMediaPublicUrl(media.path);
        if (!url) continue;
        result.push({
          mediaId: media.id,
          url,
          alt: media.alt?.trim() || 'Hình ảnh sự kiện',
          width: media.width,
          height: media.height,
          sortOrder: row.sort_order,
        });
      }

      return result;
    },
    ['event-images', eventId],
    {
      tags: [CACHE_TAGS.EVENTS],
      revalidate: 300,
    },
  );

  return fetcher();
}

export async function getEventRelatedPosts(eventId: string): Promise<PostSummary[]> {
  const fetcher = unstable_cache(
    async () => {
      const supabase = createPublicSupabaseClient();
      if (!supabase) return [];

      const { data, error } = await supabase
        .from('posts')
        .select(
          'id, slug, title, excerpt, cover_url, cover_alt, tags, type, event_id, published_at, author_name, updated_at',
        )
        .eq('event_id', eventId)
        .eq('status', 'published')
        .order('published_at', { ascending: false });

      if (error) {
        throw new Error(`Không thể tải bài viết liên quan: ${error.message}`);
      }

      return data ?? [];
    },
    ['event-related-posts', eventId],
    {
      tags: [CACHE_TAGS.POSTS],
      revalidate: 300,
    },
  );

  return fetcher();
}
