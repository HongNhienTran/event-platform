import type { Database, EventPhase } from '@/types/database';

export type EventRow = Database['public']['Tables']['events']['Row'] & {
  phase?: EventPhase;
};

export interface GroupedEvents {
  ongoing: EventRow[];
  upcoming: EventRow[];
  ended: EventRow[];
}

export const EVENT_PHASE_LABELS: Record<EventPhase, string> = {
  ongoing: 'Đang diễn ra',
  upcoming: 'Sắp diễn ra',
  ended: 'Đã kết thúc',
};

export function computeEventPhase(
  startAt: string,
  endAt: string,
  now: Date = new Date(),
): EventPhase {
  const startMs = new Date(startAt).getTime();
  const endMs = new Date(endAt).getTime();
  const nowMs = now.getTime();

  if (startMs > nowMs) return 'upcoming';
  if (endMs < nowMs) return 'ended';
  return 'ongoing';
}

export function groupPublishedEvents(
  events: EventRow[],
  now: Date = new Date(),
): GroupedEvents {
  const ongoing: EventRow[] = [];
  const upcoming: EventRow[] = [];
  const ended: EventRow[] = [];

  for (const ev of events) {
    if (ev.status !== 'published') continue;
    const phase = computeEventPhase(ev.start_at, ev.end_at, now);
    const enriched: EventRow = { ...ev, phase };

    if (phase === 'ongoing') ongoing.push(enriched);
    else if (phase === 'upcoming') upcoming.push(enriched);
    else ended.push(enriched);
  }

  ongoing.sort((a, b) => new Date(a.start_at).getTime() - new Date(b.start_at).getTime());
  upcoming.sort((a, b) => new Date(a.start_at).getTime() - new Date(b.start_at).getTime());
  ended.sort((a, b) => new Date(b.end_at).getTime() - new Date(a.end_at).getTime());

  return { ongoing, upcoming, ended };
}

export function selectEventBannerItems(
  grouped: GroupedEvents,
  maxItems = 5,
): EventRow[] {
  const groups: EventRow[][] = [grouped.ongoing, grouped.upcoming, grouped.ended];

  for (const group of groups) {
    if (group.length === 0) continue;
    const withCover = group.filter(
      (ev) => typeof ev.cover_url === 'string' && ev.cover_url.trim().length > 0,
    );
    if (withCover.length > 0) {
      return withCover.slice(0, maxItems);
    }
  }

  return [];
}
