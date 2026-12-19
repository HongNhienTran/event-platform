const VN_TIME_ZONE = 'Asia/Ho_Chi_Minh';

export function formatDateVN(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';

  return new Intl.DateTimeFormat('vi-VN', {
    timeZone: VN_TIME_ZONE,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

export function formatEventRangeVN(startIso: string, endIso: string): string {
  const start = new Date(startIso);
  const end = new Date(endIso);
  if (Number.isNaN(start.getTime())) return '';
  if (Number.isNaN(end.getTime())) return formatDateVN(startIso);

  const startDay = formatDateVN(startIso);
  const endDay = formatDateVN(endIso);

  if (startDay === endDay) {
    const startTime = new Intl.DateTimeFormat('vi-VN', {
      timeZone: VN_TIME_ZONE,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(start);
    const endTime = new Intl.DateTimeFormat('vi-VN', {
      timeZone: VN_TIME_ZONE,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(end);
    return `${startDay} · ${startTime} – ${endTime}`;
  }

  return `${startDay} – ${endDay}`;
}
