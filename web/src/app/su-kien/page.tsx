import type { Metadata } from 'next';
import { BannerCarousel, type BannerSlide } from '@/components/ui/BannerCarousel';
import { EventsBrowser } from '@/components/EventsBrowser';
import { getGroupedEvents } from '@/lib/data/events';
import { EVENT_PHASE_LABELS } from '@/lib/events/grouping';
import { formatEventRangeVN } from '@/lib/date';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Sự kiện',
  description:
    'Khám phá các sự kiện đang diễn ra, sắp diễn ra và đã tổ chức bởi Brotherhood Event.',
  alternates: { canonical: '/su-kien' },
};

export default async function EventsPage() {
  const { grouped, bannerItems } = await getGroupedEvents();

  const slides: BannerSlide[] = bannerItems
    .filter((ev) => Boolean(ev.cover_url))
    .map((ev) => {
      const phase = ev.phase ?? 'upcoming';
      return {
        id: ev.id,
        title: ev.title,
        subtitle: ev.location
          ? `${formatEventRangeVN(ev.start_at, ev.end_at)} · ${ev.location}`
          : formatEventRangeVN(ev.start_at, ev.end_at),
        imageUrl: ev.cover_url!,
        imageAlt: ev.cover_alt?.trim() || ev.title,
        href: `/su-kien/${ev.slug}`,
        badgeLabel: EVENT_PHASE_LABELS[phase],
        badgeTone:
          phase === 'ongoing' ? 'live' : phase === 'upcoming' ? 'upcoming' : 'ended',
      };
    });

  return (
    <>
      <section className="bg-deep-ocean-blue text-on-deep-ocean-blue py-16 border-b border-dark-outline">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 flex flex-col gap-4">
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-deep-ocean-blue text-balance">
              Các sự kiện sắp diễn ra, đang diễn ra và đã tổ chức.
            </h1>
            <p className="font-body text-body-lg text-dark-on-surface-variant max-w-prose">
              Khám phá các hội nghị, sự kiện kích hoạt thương hiệu và diễn đàn cấp cao do Brotherhood Event sản xuất.
            </p>
          </div>

          <div className="lg:col-span-6">
            <BannerCarousel
              slides={slides}
              ctaLabel="Xem chi tiết sự kiện"
              emptyTitle="Hiện chưa có sự kiện nào có ảnh đại diện"
            />
          </div>
        </div>
      </section>

      <EventsBrowser grouped={grouped} />
    </>
  );
}
