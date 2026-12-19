'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Calendar, MapPin, Search } from 'lucide-react';
import type { EventPhase } from '@/types/database';
import {
  EVENT_PHASE_LABELS,
  type EventRow,
  type GroupedEvents,
} from '@/lib/events/grouping';
import { formatEventRangeVN } from '@/lib/date';
import { NeutralFallbackImage } from './ui/NeutralFallbackImage';
import { EmptyState } from './ui/EmptyState';

type FilterTab = 'all' | EventPhase;

const TABS: { id: FilterTab; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'ongoing', label: 'Đang diễn ra' },
  { id: 'upcoming', label: 'Sắp diễn ra' },
  { id: 'ended', label: 'Đã kết thúc' },
];

function EventCard({ event }: { event: EventRow }) {
  const phase = event.phase ?? 'upcoming';
  const badgeLabel = EVENT_PHASE_LABELS[phase];

  const badgeClass =
    phase === 'ongoing'
      ? 'bg-red-tint text-ink-black'
      : phase === 'upcoming'
        ? 'bg-primary-tint text-deep-ocean-blue'
        : 'bg-cloud-white text-light-on-surface-variant';

  return (
    <Link
      href={`/su-kien/${event.slug}`}
      className="group bg-pure-white border border-border-gray hover:border-electric-blue rounded-md overflow-hidden flex flex-col h-full transition-colors duration-state-change"
    >
      <div className="relative h-56 w-full overflow-hidden bg-cloud-white">
        {event.cover_url ? (
          <Image
            src={event.cover_url}
            alt={event.cover_alt?.trim() || event.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover group-hover:scale-105 transition-transform duration-surface-enter ease-surface-enter"
          />
        ) : (
          <NeutralFallbackImage className="w-full h-full" />
        )}
      </div>

      <div className="p-6 flex flex-col flex-1 justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-full font-label text-label-md ${badgeClass}`}
            >
              {phase === 'ongoing' ? (
                <span className="w-1.5 h-1.5 rounded-full bg-flame-red" aria-hidden="true" />
              ) : null}
              {badgeLabel}
            </span>
          </div>

          <h3 className="font-headline text-title-lg text-ink-black group-hover:text-light-secondary transition-colors duration-state-change">
            {event.title}
          </h3>

          {event.summary ? (
            <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-2">
              {event.summary}
            </p>
          ) : null}

          <div className="flex flex-col gap-1 pt-1 text-light-on-surface-variant">
            <div className="flex items-center gap-1 font-body text-body-sm tabular-nums">
              <Calendar className="w-4 h-4 text-light-secondary shrink-0" aria-hidden="true" />
              <span>{formatEventRangeVN(event.start_at, event.end_at)}</span>
            </div>
            {event.location ? (
              <div className="flex items-center gap-1 font-body text-body-sm">
                <MapPin className="w-4 h-4 text-light-secondary shrink-0" aria-hidden="true" />
                <span className="line-clamp-1">{event.location}</span>
              </div>
            ) : null}
          </div>
        </div>

        <span className="font-label text-label-lg text-light-secondary inline-flex items-center gap-1 pt-1">
          <span>Xem chi tiết</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}

export function EventsBrowser({ grouped }: { grouped: GroupedEvents }) {
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [query, setQuery] = useState('');

  const totalCount =
    grouped.ongoing.length + grouped.upcoming.length + grouped.ended.length;

  const filteredSections = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matchQuery = (ev: EventRow) => {
      if (!q) return true;
      const haystack = `${ev.title} ${ev.location ?? ''} ${ev.summary ?? ''}`.toLowerCase();
      return haystack.includes(q);
    };

    const sections: { key: EventPhase; title: string; items: EventRow[] }[] = [
      { key: 'ongoing', title: 'Đang diễn ra', items: grouped.ongoing.filter(matchQuery) },
      { key: 'upcoming', title: 'Sắp diễn ra', items: grouped.upcoming.filter(matchQuery) },
      { key: 'ended', title: 'Đã kết thúc', items: grouped.ended.filter(matchQuery) },
    ];

    return sections.filter((section) => {
      if (activeTab !== 'all' && section.key !== activeTab) return false;
      return section.items.length > 0;
    });
  }, [activeTab, grouped, query]);

  if (totalCount === 0) {
    return (
      <section className="bg-pure-white py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-6">
          <EmptyState
            title="Hiện chưa có sự kiện nào"
            description="Danh sách sự kiện đang được cập nhật. Quý khách vui lòng quay lại sau hoặc liên hệ trực tiếp với chúng tôi."
            actionLabel="Liên hệ tư vấn"
            actionHref="/ve-chung-toi#lien-he"
          />
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="bg-cloud-white py-8 border-b border-border-gray">
        <div className="max-w-7xl mx-auto px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div
            role="tablist"
            aria-label="Trạng thái sự kiện"
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded bg-pure-white border border-border-gray w-fit"
          >
            {TABS.map((tab) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-5 py-2 rounded-sm font-label text-label-md transition-colors duration-state-change ${
                    selected
                      ? 'bg-deep-ocean-blue text-on-deep-ocean-blue'
                      : 'text-light-on-surface-variant hover:text-ink-black'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <label className="w-full lg:w-80 flex flex-col">
            <span className="sr-only">Tìm kiếm sự kiện</span>
            <div className="relative flex items-center">
              <Search
                className="w-4 h-4 text-muted-gray absolute left-4 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm sự kiện, địa điểm..."
                className="w-full pl-10 pr-4 py-2 rounded border border-border-gray bg-pure-white text-ink-black placeholder:text-muted-gray focus:border-electric-blue focus:ring-2 focus:ring-primary-tint focus:outline-none text-body-md"
              />
            </div>
          </label>
        </div>
      </section>

      <section className="bg-pure-white py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-6 flex flex-col gap-16">
          {filteredSections.length === 0 ? (
            <EmptyState
              title="Không tìm thấy sự kiện phù hợp"
              description="Thử thay đổi bộ lọc trạng thái hoặc từ khóa tìm kiếm khác."
            />
          ) : (
            filteredSections.map((section) => (
              <div key={section.key} className="flex flex-col gap-6">
                <div className="flex items-center justify-between border-b border-border-gray pb-2">
                  <h2 className="font-headline text-headline-md text-ink-black">
                    {section.title}
                  </h2>
                  <span className="font-label text-label-md text-muted-gray tabular-nums">
                    {section.items.length} sự kiện
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
                  {section.items.map((event) => (
                    <EventCard key={event.id} event={event} />
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </>
  );
}
