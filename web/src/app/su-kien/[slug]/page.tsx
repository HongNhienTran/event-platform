import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Calendar, ExternalLink, MapPin } from 'lucide-react';
import {
  getEventBySlug,
  getEventImages,
  getEventRelatedPosts,
} from '@/lib/data/events';
import { computeEventPhase, EVENT_PHASE_LABELS } from '@/lib/events/grouping';
import { formatDateVN, formatEventRangeVN } from '@/lib/date';
import { BlockRenderer } from '@/components/ui/BlockRenderer';
import { NeutralFallbackImage } from '@/components/ui/NeutralFallbackImage';
import { sanitizeHref } from '@/lib/blocks/sanitize';

export const revalidate = 60;

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) {
    return { title: 'Không tìm thấy sự kiện' };
  }

  return {
    title: event.title,
    description: event.summary ?? undefined,
    alternates: { canonical: `/su-kien/${event.slug}` },
    openGraph: {
      title: event.title,
      description: event.summary ?? undefined,
      images: event.cover_url
        ? [{ url: event.cover_url, alt: event.cover_alt ?? event.title }]
        : undefined,
    },
  };
}

export default async function EventDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) notFound();

  const [images, relatedPosts] = await Promise.all([
    getEventImages(event.id),
    getEventRelatedPosts(event.id),
  ]);

  const phase = event.phase ?? computeEventPhase(event.start_at, event.end_at);
  const phaseLabel = EVENT_PHASE_LABELS[phase];
  const safeRegUrl = sanitizeHref(event.registration_url);

  const badgeClass =
    phase === 'ongoing'
      ? 'bg-flame-red text-pure-white'
      : phase === 'upcoming'
        ? 'bg-electric-blue text-pure-white'
        : 'bg-dark-surface-container text-dark-on-surface-variant';

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'http://localhost:3000';
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: event.title,
    description: event.summary ?? undefined,
    startDate: event.start_at,
    endDate: event.end_at,
    image: event.cover_url ?? undefined,
    url: `${siteUrl}/su-kien/${event.slug}`,
    location: event.location ? { '@type': 'Place', name: event.location } : undefined,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="bg-deep-ocean-blue text-on-deep-ocean-blue py-16 border-b border-dark-outline">
        <div className="max-w-7xl mx-auto px-6 flex flex-col gap-8">
          <Link
            href="/su-kien"
            className="inline-flex items-center gap-1 font-label text-label-lg text-dark-on-surface-variant hover:text-on-deep-ocean-blue w-fit transition-colors duration-state-change"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Quay lại Danh sách Sự kiện</span>
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 flex flex-col gap-4">
              <span
                className={`w-fit px-2 py-1 rounded-full font-label text-label-md uppercase ${badgeClass}`}
              >
                {phaseLabel}
              </span>
              <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-deep-ocean-blue text-balance">
                {event.title}
              </h1>
              {event.summary ? (
                <p className="font-body text-body-lg text-dark-on-surface-variant text-pretty">
                  {event.summary}
                </p>
              ) : null}

              <div className="flex flex-col gap-1 text-dark-on-surface-variant">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-fire-amber shrink-0" aria-hidden="true" />
                  <span className="font-body text-body-md tabular-nums">
                    {formatEventRangeVN(event.start_at, event.end_at)}
                  </span>
                </div>
                {event.location ? (
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-fire-amber shrink-0" aria-hidden="true" />
                    <span className="font-body text-body-md">{event.location}</span>
                  </div>
                ) : null}
              </div>

              {safeRegUrl ? (
                <div className="pt-2 flex flex-col gap-1">
                  <a
                    href={safeRegUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-fit inline-flex items-center justify-center gap-2 px-8 py-4 rounded bg-light-secondary text-light-on-secondary hover:bg-electric-blue font-label text-label-lg transition-colors duration-state-change"
                  >
                    <span>Đăng ký tại trang chính thức</span>
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  </a>
                  <p className="font-body text-body-sm text-dark-on-surface-variant">
                    Liên kết sẽ mở cổng đăng ký chính thức của ban tổ chức trong tab mới.
                  </p>
                </div>
              ) : null}
            </div>

            <div className="lg:col-span-6">
              <div className="relative w-full aspect-[16/10] rounded-lg overflow-hidden border border-dark-outline">
                {event.cover_url ? (
                  <Image
                    src={event.cover_url}
                    alt={event.cover_alt?.trim() || event.title}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                ) : (
                  <NeutralFallbackImage variant="dark" className="w-full h-full" />
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-pure-white py-16 lg:py-24 border-b border-border-gray">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-8">
            <BlockRenderer content={event.content} />
          </div>

          <aside className="lg:col-span-4 flex flex-col gap-6">
            <div className="p-8 rounded-lg border border-border-gray bg-cloud-white flex flex-col gap-4">
              <h2 className="font-headline text-title-lg text-ink-black">
                Thông tin Sự kiện
              </h2>
              <div className="flex flex-col gap-2 border-t border-border-gray pt-4">
                <div className="flex justify-between gap-4">
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    Trạng thái
                  </span>
                  <span className="font-label text-label-md text-deep-ocean-blue">
                    {phaseLabel}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    Thời gian
                  </span>
                  <span className="font-body text-body-sm text-ink-black tabular-nums text-right">
                    {formatEventRangeVN(event.start_at, event.end_at)}
                  </span>
                </div>
                {event.location ? (
                  <div className="flex justify-between gap-4">
                    <span className="font-label text-label-md text-light-on-surface-variant">
                      Địa điểm
                    </span>
                    <span className="font-body text-body-sm text-ink-black text-right">
                      {event.location}
                    </span>
                  </div>
                ) : null}
              </div>

              {safeRegUrl ? (
                <a
                  href={safeRegUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded bg-light-secondary text-light-on-secondary hover:bg-deep-ocean-blue font-label text-label-lg transition-colors duration-state-change"
                >
                  <span>Đi tới trang đăng ký</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>
              ) : null}
            </div>
          </aside>
        </div>
      </section>

      {images.length > 0 ? (
        <section className="bg-cloud-white py-16 border-b border-border-gray">
          <div className="max-w-7xl mx-auto px-6 flex flex-col gap-8">
            <h2 className="font-headline text-headline-md text-ink-black">
              Thư viện Hình ảnh Sự kiện
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {images.map((img) => (
                <div
                  key={img.mediaId}
                  className="relative w-full h-60 rounded-md overflow-hidden border border-border-gray bg-pure-white"
                >
                  <Image
                    src={img.url}
                    alt={img.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {relatedPosts.length > 0 ? (
        <section className="bg-pure-white py-16 border-b border-border-gray">
          <div className="max-w-7xl mx-auto px-6 flex flex-col gap-8">
            <h2 className="font-headline text-headline-md text-ink-black">
              Bài viết Liên quan
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {relatedPosts.map((post) => (
                <Link
                  key={post.id}
                  href={`/bai-viet/${post.slug}`}
                  className="group bg-pure-white border border-border-gray hover:border-electric-blue rounded-md overflow-hidden flex flex-col h-full transition-colors duration-state-change"
                >
                  <div className="relative h-48 w-full overflow-hidden bg-cloud-white">
                    {post.cover_url ? (
                      <Image
                        src={post.cover_url}
                        alt={post.cover_alt?.trim() || post.title}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-surface-enter ease-surface-enter"
                      />
                    ) : (
                      <NeutralFallbackImage className="w-full h-full" />
                    )}
                  </div>
                  <div className="p-6 flex flex-col flex-1 justify-between gap-2">
                    <div className="flex flex-col gap-1">
                      {post.published_at ? (
                        <span className="font-label text-label-md text-light-secondary tabular-nums">
                          {formatDateVN(post.published_at)}
                        </span>
                      ) : null}
                      <h3 className="font-headline text-title-lg text-ink-black group-hover:text-light-secondary">
                        {post.title}
                      </h3>
                      {post.excerpt ? (
                        <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-2">
                          {post.excerpt}
                        </p>
                      ) : null}
                    </div>
                    <span className="inline-flex items-center gap-1 font-label text-label-lg text-light-secondary">
                      <span>Đọc bài viết</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
