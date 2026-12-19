import { unstable_cache } from 'next/cache';
import { CACHE_TAGS } from '@/lib/constants';
import { createPublicSupabaseClient } from '@/lib/supabase';
import { getMediaPublicUrl } from '@/lib/media';

export interface HomeBannerData {
  id: string;
  heading: string | null;
  subheading: string | null;
  linkUrl: string | null;
  imageUrl: string | null;
  imageAlt: string;
}

async function fetchHomeBanner(): Promise<HomeBannerData | null> {
  const supabase = createPublicSupabaseClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from('home_banner')
    .select('id, media_id, heading, subheading, link_url')
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error(`Không thể tải banner Trang chủ: ${error.message}`);
  }

  if (!data) return null;

  let imageUrl: string | null = null;
  let imageAlt = 'Banner Brotherhood Event';

  if (data.media_id) {
    const { data: mediaData, error: mediaError } = await supabase
      .from('media')
      .select('path, alt')
      .eq('id', data.media_id)
      .maybeSingle();

    if (mediaError) {
      throw new Error(`Không thể tải ảnh banner Trang chủ: ${mediaError.message}`);
    }

    if (mediaData) {
      imageUrl = getMediaPublicUrl(mediaData.path);
      if (mediaData.alt?.trim()) {
        imageAlt = mediaData.alt.trim();
      }
    }
  }

  return {
    id: data.id,
    heading: data.heading,
    subheading: data.subheading,
    linkUrl: data.link_url,
    imageUrl,
    imageAlt,
  };
}

export const getHomeBanner = unstable_cache(fetchHomeBanner, ['home-banner'], {
  tags: [CACHE_TAGS.HOME_BANNER],
  revalidate: 300,
});
