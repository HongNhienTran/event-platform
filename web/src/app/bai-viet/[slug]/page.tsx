import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Calendar, MapPin, User } from 'lucide-react';
import { getPostBySlug } from '@/lib/data/posts';
import { getEventSummaryById } from '@/lib/data/events';
import { formatDateVN, formatEventRangeVN } from '@/lib/date';
import { BlockRenderer } from '@/components/ui/BlockRenderer';
import { NeutralFallbackImage } from '@/components/ui/NeutralFallbackImage';

export const revalidate = 300;

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) {
    return { title: 'Không tìm thấy bài viết' };
  }

  const metaTitle = post.seo_title?.trim() || post.title;
  const metaDescription = post.seo_description?.trim() || post.excerpt || undefined;

  return {
    title: metaTitle,
    description: metaDescription,
    alternates: { canonical: `/bai-viet/${post.slug}` },
    openGraph: {
      type: 'article',
      title: metaTitle,
      description: metaDescription,
      publishedTime: post.published_at ?? undefined,
      authors: post.author_name ? [post.author_name] : undefined,
      images: post.cover_url
        ? [{ url: post.cover_url, alt: post.cover_alt ?? post.title }]
        : undefined,
    },
  };
}

export default async function PostDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  const relatedEvent = post.event_id
    ? await getEventSummaryById(post.event_id)
    : null;

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'http://localhost:3000';
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.seo_description?.trim() || post.excerpt || undefined,
    image: post.cover_url ?? undefined,
    datePublished: post.published_at ?? undefined,
    dateModified: post.updated_at,
    author: post.author_name
      ? { '@type': 'Person', name: post.author_name }
      : { '@type': 'Organization', name: 'Brotherhood Event' },
    mainEntityOfPage: `${siteUrl}/bai-viet/${post.slug}`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <article className="bg-pure-white py-16 border-b border-border-gray">
        <div className="max-w-4xl mx-auto px-6 flex flex-col gap-8">
          <Link
            href="/bai-viet"
            className="inline-flex items-center gap-1 font-label text-label-lg text-light-secondary hover:text-deep-ocean-blue w-fit transition-colors duration-state-change"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Quay lại Danh sách Bài viết</span>
          </Link>

          <header className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-4 text-light-on-surface-variant">
              <span className="px-2 py-1 rounded-full bg-primary-tint text-deep-ocean-blue font-label text-label-md uppercase">
                {post.type === 'event' ? 'Sự kiện' : 'Dự án'}
              </span>
              {post.published_at ? (
                <span className="inline-flex items-center gap-1 font-body text-body-sm tabular-nums">
                  <Calendar className="w-4 h-4 text-light-secondary" aria-hidden="true" />
                  {formatDateVN(post.published_at)}
                </span>
              ) : null}
              {post.author_name ? (
                <span className="inline-flex items-center gap-1 font-body text-body-sm">
                  <User className="w-4 h-4 text-light-secondary" aria-hidden="true" />
                  {post.author_name}
                </span>
              ) : null}
            </div>

            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-ink-black text-balance">
              {post.title}
            </h1>

            {post.excerpt ? (
              <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
                {post.excerpt}
              </p>
            ) : null}

            {post.tags && post.tags.length > 0 ? (
              <div className="flex flex-wrap items-center gap-1 pt-1">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-4 py-1 rounded-full bg-cloud-white border border-border-gray font-label text-label-sm text-light-on-surface-variant"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            ) : null}
          </header>

          <figure className="flex flex-col gap-1">
            <div className="relative w-full aspect-[16/9] rounded-lg overflow-hidden border border-border-gray bg-cloud-white">
              {post.cover_url ? (
                <Image
                  src={post.cover_url}
                  alt={post.cover_alt?.trim() || post.title}
                  fill
                  priority
                  sizes="(max-width: 896px) 100vw, 896px"
                  className="object-cover"
                />
              ) : (
                <NeutralFallbackImage className="w-full h-full" />
              )}
            </div>
            {post.cover_alt ? (
              <figcaption className="font-body text-body-sm text-muted-gray text-center">
                {post.cover_alt}
              </figcaption>
            ) : null}
          </figure>

          <BlockRenderer content={post.content} />

          {relatedEvent ? (
            <aside className="mt-6 p-6 rounded-lg border border-border-gray bg-cloud-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-md uppercase text-light-secondary">
                  Sự kiện liên quan
                </span>
                <h2 className="font-headline text-title-lg text-ink-black">
                  {relatedEvent.title}
                </h2>
                <div className="flex flex-wrap items-center gap-4 text-light-on-surface-variant font-body text-body-sm">
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Calendar className="w-4 h-4 text-light-secondary" aria-hidden="true" />
                    {formatEventRangeVN(relatedEvent.start_at, relatedEvent.end_at)}
                  </span>
                  {relatedEvent.location ? (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-4 h-4 text-light-secondary" aria-hidden="true" />
                      {relatedEvent.location}
                    </span>
                  ) : null}
                </div>
              </div>
              <Link
                href={`/su-kien/${relatedEvent.slug}`}
                className="inline-flex items-center gap-1 px-6 py-2 rounded bg-light-secondary text-light-on-secondary hover:bg-deep-ocean-blue font-label text-label-lg shrink-0 transition-colors duration-state-change"
              >
                <span>Xem sự kiện</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </aside>
          ) : null}
        </div>
      </article>
    </>
  );
}
