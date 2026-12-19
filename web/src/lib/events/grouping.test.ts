import { describe, expect, it } from 'vitest';
import {
  computeEventPhase,
  groupPublishedEvents,
  selectEventBannerItems,
  type EventRow,
} from '@/lib/events/grouping';

function makeEvent(overrides: Partial<EventRow>): EventRow {
  return {
    id: 'id-1',
    slug: 'su-kien-1',
    title: 'Sự kiện 1',
    summary: null,
    content: [],
    cover_url: 'https://example.com/cover.jpg',
    cover_alt: null,
    location: null,
    start_at: '2026-12-20T09:00:00Z',
    end_at: '2026-12-20T18:00:00Z',
    registration_url: null,
    status: 'published',
    is_featured: false,
    created_at: '2026-12-01T00:00:00Z',
    updated_at: '2026-12-01T00:00:00Z',
    ...overrides,
  };
}

describe('computeEventPhase', () => {
  const now = new Date('2026-12-19T12:00:00Z');

  it('xác định đang diễn ra khi now nằm giữa start_at và end_at', () => {
    expect(computeEventPhase('2026-12-19T08:00:00Z', '2026-12-19T18:00:00Z', now)).toBe(
      'ongoing',
    );
  });

  it('xác định sắp diễn ra khi start_at ở tương lai', () => {
    expect(computeEventPhase('2026-12-20T08:00:00Z', '2026-12-20T18:00:00Z', now)).toBe(
      'upcoming',
    );
  });

  it('xác định đã kết thúc khi end_at đã qua', () => {
    expect(computeEventPhase('2026-12-18T08:00:00Z', '2026-12-18T18:00:00Z', now)).toBe(
      'ended',
    );
  });
});

describe('groupPublishedEvents & selectEventBannerItems', () => {
  const now = new Date('2026-12-19T12:00:00Z');

  it('loại bỏ sự kiện draft/archived và sắp xếp đúng từng nhóm', () => {
    const events: EventRow[] = [
      makeEvent({
        id: 'draft-1',
        status: 'draft',
        start_at: '2026-12-19T10:00:00Z',
        end_at: '2026-12-19T15:00:00Z',
      }),
      makeEvent({
        id: 'upcoming-late',
        start_at: '2026-12-25T10:00:00Z',
        end_at: '2026-12-25T15:00:00Z',
      }),
      makeEvent({
        id: 'upcoming-soon',
        start_at: '2026-12-20T10:00:00Z',
        end_at: '2026-12-20T15:00:00Z',
      }),
      makeEvent({
        id: 'ended-old',
        start_at: '2026-12-10T10:00:00Z',
        end_at: '2026-12-10T15:00:00Z',
      }),
      makeEvent({
        id: 'ended-recent',
        start_at: '2026-12-18T10:00:00Z',
        end_at: '2026-12-18T15:00:00Z',
      }),
    ];

    const grouped = groupPublishedEvents(events, now);
    expect(grouped.ongoing).toHaveLength(0);
    expect(grouped.upcoming.map((e) => e.id)).toEqual(['upcoming-soon', 'upcoming-late']);
    expect(grouped.ended.map((e) => e.id)).toEqual(['ended-recent', 'ended-old']);
  });

  it('chỉ lấy nhóm đầu tiên có ảnh cho banner và không trộn nhóm', () => {
    const events: EventRow[] = [
      makeEvent({
        id: 'ongoing-no-cover',
        cover_url: null,
        start_at: '2026-12-19T08:00:00Z',
        end_at: '2026-12-19T18:00:00Z',
      }),
      makeEvent({
        id: 'ongoing-with-cover',
        cover_url: 'https://example.com/1.jpg',
        start_at: '2026-12-19T09:00:00Z',
        end_at: '2026-12-19T18:00:00Z',
      }),
      makeEvent({
        id: 'upcoming-with-cover',
        cover_url: 'https://example.com/2.jpg',
        start_at: '2026-12-20T09:00:00Z',
        end_at: '2026-12-20T18:00:00Z',
      }),
    ];

    const grouped = groupPublishedEvents(events, now);
    const banner = selectEventBannerItems(grouped, 5);
    expect(banner.map((e) => e.id)).toEqual(['ongoing-with-cover']);
  });

  it('fallback sang nhóm sắp diễn ra rồi đã kết thúc và giới hạn tối đa 5 ảnh', () => {
    const upcomingEvents: EventRow[] = Array.from({ length: 7 }, (_, i) =>
      makeEvent({
        id: `up-${i}`,
        start_at: `2026-12-2${i}T09:00:00Z`,
        end_at: `2026-12-2${i}T18:00:00Z`,
      }),
    );

    const grouped = groupPublishedEvents(upcomingEvents, now);
    const banner = selectEventBannerItems(grouped, 5);
    expect(banner).toHaveLength(5);
    expect(banner[0]?.id).toBe('up-0');
  });
});
