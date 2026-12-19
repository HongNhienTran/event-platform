import type { MetadataRoute } from 'next';
import { getPublishedServices } from '@/lib/data/services';
import { getPublishedEvents } from '@/lib/data/events';
import { getPublishedPosts } from '@/lib/data/posts';

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'http://localhost:3000';

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, changeFrequency: 'daily', priority: 1 },
    { url: `${siteUrl}/dich-vu`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${siteUrl}/su-kien`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${siteUrl}/bai-viet`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${siteUrl}/ve-chung-toi`, changeFrequency: 'monthly', priority: 0.7 },
  ];

  try {
    const [services, events, posts] = await Promise.all([
      getPublishedServices(),
      getPublishedEvents(),
      getPublishedPosts(),
    ]);

    const serviceEntries: MetadataRoute.Sitemap = services.map((s) => ({
      url: `${siteUrl}/dich-vu/${s.slug}`,
      lastModified: s.updated_at,
      changeFrequency: 'weekly',
      priority: 0.7,
    }));

    const eventEntries: MetadataRoute.Sitemap = events.map((e) => ({
      url: `${siteUrl}/su-kien/${e.slug}`,
      lastModified: e.updated_at,
      changeFrequency: 'daily',
      priority: 0.8,
    }));

    const postEntries: MetadataRoute.Sitemap = posts.map((p) => ({
      url: `${siteUrl}/bai-viet/${p.slug}`,
      lastModified: p.updated_at,
      changeFrequency: 'weekly',
      priority: 0.7,
    }));

    return [...staticRoutes, ...serviceEntries, ...eventEntries, ...postEntries];
  } catch {
    return staticRoutes;
  }
}
